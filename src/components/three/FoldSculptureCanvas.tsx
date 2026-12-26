import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { useIsMobile, useReducedMotion } from '../../lib/hooks';
import { studioAudio } from '../../lib/audio';
import WebGLBoundary from './WebGLBoundary';

const PETAL_COUNT = 6;

/* ── Custom GLSL Champagne-Gold Fresnel Halo Shader (with tonemapping & colorspace) ── */
const CORE_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uUnfold;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vPulse;

  void main() {
    float ripple = sin(position.y * 5.0 + uTime * 1.4) * cos(position.x * 4.5 - uTime * 1.1) * 0.028 * (0.35 + uUnfold * 0.65);
    vec3 displaced = position + normal * ripple;
    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPos.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vPulse = 0.5 + 0.5 * sin(uTime * 1.5 + position.y * 3.0);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const CORE_FRAG = /* glsl */ `
  uniform float uUnfold;
  uniform float uHover;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vPulse;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float ndotv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 2.2);

    vec3 richGold = vec3(0.95, 0.72, 0.28);
    vec3 hotChampagne = vec3(1.15, 0.92, 0.52);
    vec3 col = mix(richGold, hotChampagne, fresnel);
    float alpha = fresnel * (0.28 + uUnfold * 0.48 + uHover * 0.16 + vPulse * 0.08);

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.85));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/* ── Subtle Champagne Gold Dust Motes Shader ── */
const MOTE_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uUnfold;
  uniform float uPixelRatio;

  attribute float aSeed;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float spread = 1.0 + uUnfold * 0.42;
    p *= spread;
    p.y += sin(uTime * 0.55 + aSeed * 6.2831) * 0.16;
    p.x += cos(uTime * 0.42 + aSeed * 6.2831) * 0.12;

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp((1.5 + aSeed * 2.1) * uPixelRatio * (7.5 / max(1.8, -mvPos.z)), 1.2, 6.5);
    vAlpha = (0.16 + 0.36 * (0.5 + 0.5 * sin(uTime * 0.9 + aSeed * 12.0))) * (0.65 + uUnfold * 0.35);
  }
`;

const MOTE_FRAG = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.08, d) * vAlpha;
    gl_FragColor = vec4(0.84, 0.70, 0.43, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Builds one architectural faceted origami blade pointing along +Y, hinged cleanly at its base y=0 */
function createOrigamiBladeGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.34, 0);
  shape.lineTo(0.34, 0);
  shape.lineTo(0.18, 0.92);
  shape.lineTo(0, 1.48);
  shape.lineTo(-0.18, 0.92);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.048,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 1,
  });
  geo.translate(0, 0, -0.024);
  geo.computeVertexNormals();
  return geo;
}

interface RigProps {
  scrollProgressRef: MutableRefObject<number>;
  isMobile: boolean;
  dragSpinRef: MutableRefObject<{ yaw: number; pitch: number; velX: number; velY: number }>;
  hoverRef: MutableRefObject<number>;
}

function FoldSculptureRig({ scrollProgressRef, isMobile, dragSpinRef, hoverRef }: RigProps) {
  const rootRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Group>(null);
  const coreLightRef = useRef<THREE.PointLight>(null);
  const cageRef = useRef<THREE.LineSegments>(null);
  const ringOuterRef = useRef<THREE.Mesh>(null);
  const ringInnerRef = useRef<THREE.Mesh>(null);
  const topHingesRef = useRef<(THREE.Group | null)[]>([]);
  const bottomHingesRef = useRef<(THREE.Group | null)[]>([]);
  const topAnchorsRef = useRef<(THREE.Group | null)[]>([]);
  const bottomAnchorsRef = useRef<(THREE.Group | null)[]>([]);
  const pointer = useRef(new THREE.Vector2(0, 0));
  const smoothUnfold = useRef(0);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const { bladeGeo, bladeEdgesGeo, coreGeo, auraGeo, cageEdgesGeo, obsidianMat, coreGoldMat, edgeMat, innerLiningMat, moteGeo } = useMemo(() => {
    const blade = createOrigamiBladeGeometry();
    const bladeEdges = new THREE.EdgesGeometry(blade, 22);
    const core = new THREE.OctahedronGeometry(0.56, 0);
    const aura = new THREE.IcosahedronGeometry(0.72, 2);
    const cage = new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.88, 0));

    const obsidian = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#14151b'),
      roughness: 0.2,
      metalness: 0.84,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.9,
    });

    const coreGold = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ecc674'),
      roughness: 0.19,
      metalness: 0.82,
      clearcoat: 0.9,
      clearcoatRoughness: 0.14,
      emissive: new THREE.Color('#8a5c12'),
      emissiveIntensity: 0.32,
      envMapIntensity: 2.1,
    });

    const lining = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#f2b63d'),
      roughness: 0.24,
      metalness: 0.88,
      emissive: new THREE.Color('#6b4408'),
      emissiveIntensity: 0.38,
      envMapIntensity: 1.6,
    });

    const edges = new THREE.LineBasicMaterial({
      color: new THREE.Color('#f2b63d'),
      transparent: true,
      opacity: 0.65,
    });

    const count = isMobile ? 110 : 240;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const phi = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = phi * i;
      const rad = 1.9 + (i % 7) * 0.22;
      positions[i * 3] = Math.cos(theta) * r * rad;
      positions[i * 3 + 1] = y * rad * 0.85;
      positions[i * 3 + 2] = Math.sin(theta) * r * rad;
      seeds[i] = (i * 0.61803398875) % 1;
    }
    const motes = new THREE.BufferGeometry();
    motes.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    motes.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    return {
      bladeGeo: blade,
      bladeEdgesGeo: bladeEdges,
      coreGeo: core,
      auraGeo: aura,
      cageEdgesGeo: cage,
      obsidianMat: obsidian,
      coreGoldMat: coreGold,
      edgeMat: edges,
      innerLiningMat: lining,
      moteGeo: motes,
    };
  }, [isMobile]);

  const coreUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uUnfold: { value: 0 },
      uHover: { value: 0 },
    }),
    [],
  );

  const moteUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uUnfold: { value: 0 },
      uPixelRatio: { value: Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 1.25) },
    }),
    [],
  );

  useEffect(() => {
    return () => {
      bladeGeo.dispose();
      bladeEdgesGeo.dispose();
      coreGeo.dispose();
      auraGeo.dispose();
      cageEdgesGeo.dispose();
      obsidianMat.dispose();
      coreGoldMat.dispose();
      edgeMat.dispose();
      innerLiningMat.dispose();
      moteGeo.dispose();
    };
  }, [bladeGeo, bladeEdgesGeo, coreGeo, auraGeo, cageEdgesGeo, obsidianMat, coreGoldMat, edgeMat, innerLiningMat, moteGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const audioEnergy = studioAudio.getEnergy();

    const targetUnfold = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    smoothUnfold.current = THREE.MathUtils.lerp(smoothUnfold.current, targetUnfold, Math.min(1, dt * 6.5));
    const u = smoothUnfold.current;

    // Smoothly decay user drag velocity
    dragSpinRef.current.yaw += dragSpinRef.current.velX * dt;
    dragSpinRef.current.pitch = THREE.MathUtils.clamp(
      dragSpinRef.current.pitch + dragSpinRef.current.velY * dt,
      -0.45,
      0.45,
    );
    dragSpinRef.current.velX *= Math.pow(0.08, dt);
    dragSpinRef.current.velY *= Math.pow(0.08, dt);

    coreUniforms.uTime.value = t;
    coreUniforms.uUnfold.value = u;
    coreUniforms.uHover.value = THREE.MathUtils.lerp(coreUniforms.uHover.value, hoverRef.current, dt * 5);

    moteUniforms.uTime.value = t;
    moteUniforms.uUnfold.value = u;

    // Center the obsidian-and-gold monolith gracefully behind the full-width HARBORFOLD STUDIO headline
    if (rootRef.current) {
      const targetPosX = isMobile ? 0 : THREE.MathUtils.lerp(0.12, 0, u);
      const targetPosY = isMobile ? 0.38 : THREE.MathUtils.lerp(0.06, 0.18, u);
      rootRef.current.position.x = THREE.MathUtils.lerp(rootRef.current.position.x, targetPosX, dt * 4.5);
      rootRef.current.position.y =
        THREE.MathUtils.lerp(rootRef.current.position.y, targetPosY, dt * 4.5) + Math.sin(t * 0.85) * 0.0025;

      const baseYaw = t * 0.18 + u * Math.PI * 0.95 + dragSpinRef.current.yaw + pointer.current.x * 0.26;
      const basePitch = 0.16 + u * 0.26 + dragSpinRef.current.pitch - pointer.current.y * 0.16;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, baseYaw, dt * 5);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, basePitch, dt * 5);

      const s = (isMobile ? 0.86 : THREE.MathUtils.lerp(1.06, 1.18, u)) * (1 + audioEnergy * 0.04);
      rootRef.current.scale.setScalar(THREE.MathUtils.lerp(rootRef.current.scale.x, s, dt * 5));
    }

    // Origami petal unfolding kinematics: folded diamond (u=0) -> open architectural rosette (u=1)
    const radialOffset = THREE.MathUtils.lerp(0.54, 0.86, u);
    const verticalGap = THREE.MathUtils.lerp(0.06, 0.24, u);
    // Positive tilt leans blade inward toward apex; negative opens outward like blooming origami wings
    const bladeTilt = THREE.MathUtils.lerp(-0.42, 0.92, u);

    for (let i = 0; i < PETAL_COUNT; i++) {
      const angle = (i / PETAL_COUNT) * Math.PI * 2;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const wave = Math.sin(t * 1.1 + i * 1.05) * 0.025 * (0.4 + u);

      const botAngle = angle + Math.PI / PETAL_COUNT;
      const cosB = Math.cos(botAngle);
      const sinB = Math.sin(botAngle);

      const topAnchor = topAnchorsRef.current[i];
      if (topAnchor) {
        topAnchor.position.set(cosA * radialOffset, verticalGap, sinA * radialOffset);
      }
      const topHinge = topHingesRef.current[i];
      if (topHinge) {
        topHinge.rotation.x = bladeTilt + wave;
      }

      const botAnchor = bottomAnchorsRef.current[i];
      if (botAnchor) {
        botAnchor.position.set(cosB * radialOffset, -verticalGap, sinB * radialOffset);
      }
      const botHinge = bottomHingesRef.current[i];
      if (botHinge) {
        botHinge.rotation.x = -(bladeTilt + wave);
      }
    }

    // Champagne core rises in scale & luminance as petals open, spilling warm gold light onto the obsidian blades
    if (coreRef.current) {
      const coreScale = THREE.MathUtils.lerp(0.56, 1.04, u) + audioEnergy * 0.08;
      coreRef.current.scale.setScalar(THREE.MathUtils.lerp(coreRef.current.scale.x, coreScale, dt * 5));
      coreRef.current.rotation.y -= dt * (0.35 + u * 0.45);
      coreRef.current.rotation.z += dt * 0.18;
    }
    coreGoldMat.emissiveIntensity = THREE.MathUtils.lerp(0.28, 0.72, u) + hoverRef.current * 0.18;

    if (coreLightRef.current) {
      coreLightRef.current.intensity = THREE.MathUtils.lerp(1.2, 8.5, u) + audioEnergy * 1.4;
    }

    if (cageRef.current) {
      const cageScale = THREE.MathUtils.lerp(0.58, 1.38, u);
      cageRef.current.scale.setScalar(THREE.MathUtils.lerp(cageRef.current.scale.x, cageScale, dt * 5));
      cageRef.current.rotation.y += dt * 0.24;
      cageRef.current.rotation.x -= dt * 0.14;
    }

    if (ringOuterRef.current) {
      ringOuterRef.current.rotation.z += dt * 0.14;
      ringOuterRef.current.rotation.x = 1.24 + u * 0.35;
      ringOuterRef.current.scale.setScalar(THREE.MathUtils.lerp(1, 1.22, u));
    }
    if (ringInnerRef.current) {
      ringInnerRef.current.rotation.z -= dt * 0.2;
      ringInnerRef.current.rotation.y = 0.65 + u * 0.4;
      ringInnerRef.current.scale.setScalar(THREE.MathUtils.lerp(0.92, 1.15, u));
    }

    // Gentle camera glide closer during the bloom
    const baseZ = isMobile ? 6.4 : 5.45;
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, baseZ - u * 0.55, dt * 3.5);
    state.camera.lookAt(0, 0, 0);
  });

  const indices = useMemo(() => Array.from({ length: PETAL_COUNT }, (_, i) => i), []);

  return (
    <>
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={4.2} color="#f8dca0" position={[4, 4.5, 4]} scale={[6, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.6} color="#f4efe6" position={[-5, 2.5, 3]} scale={[5, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.4} color="#e5be70" position={[0, 5, -2]} scale={[7, 2.5, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={1.8} color="#d6b26e" position={[0, -4, 2]} scale={[7, 7, 1]} target={[0, 0, 0]} />
      </Environment>

      <ambientLight intensity={0.42} color="#f4efe6" />
      <directionalLight position={[4, 5, 5]} intensity={3.2} color="#f8dfa8" />
      <directionalLight position={[-4, -2, 4]} intensity={1.6} color="#f4efe6" />

      <group ref={rootRef}>
        {/* Internal Champagne-Gold Radiance that spills across petals as they unfold */}
        <pointLight ref={coreLightRef} position={[0, 0, 0]} intensity={1.2} distance={5.5} decay={1.6} color="#f5ca72" />

        {/* Luminous Faceted 24k Champagne-Gold Core + Custom GLSL Fresnel Halo */}
        <group ref={coreRef}>
          <mesh geometry={coreGeo} material={coreGoldMat} />
          <mesh geometry={auraGeo}>
            <shaderMaterial
              vertexShader={CORE_VERT}
              fragmentShader={CORE_FRAG}
              uniforms={coreUniforms}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>

        {/* Architectural Gold Wireframe Inner Cage */}
        <lineSegments ref={cageRef} geometry={cageEdgesGeo} material={edgeMat} />

        {/* Upper Origami Crown (6 Hinged Obsidian Blades) */}
        {indices.map((i) => {
          const angle = (i / PETAL_COUNT) * Math.PI * 2;
          return (
            <group
              key={`top-${i}`}
              ref={(el) => {
                topAnchorsRef.current[i] = el;
              }}
              rotation={[0, -angle + Math.PI / 2, 0]}
            >
              <group
                ref={(el) => {
                  topHingesRef.current[i] = el;
                }}
              >
                <mesh geometry={bladeGeo} material={obsidianMat} />
                <lineSegments geometry={bladeEdgesGeo} material={edgeMat} />
                {/* Thin inner gold inlay strip along spine */}
                <mesh position={[0, 0.72, -0.044]} material={innerLiningMat}>
                  <boxGeometry args={[0.024, 1.15, 0.008]} />
                </mesh>
              </group>
            </group>
          );
        })}

        {/* Lower Mirrored Origami Crown (6 Hinged Obsidian Blades) */}
        {indices.map((i) => {
          const botAngle = (i / PETAL_COUNT) * Math.PI * 2 + Math.PI / PETAL_COUNT;
          return (
            <group
              key={`bot-${i}`}
              ref={(el) => {
                bottomAnchorsRef.current[i] = el;
              }}
              rotation={[0, -botAngle + Math.PI / 2, 0]}
            >
              <group
                ref={(el) => {
                  bottomHingesRef.current[i] = el;
                }}
              >
                <group rotation={[0, 0, Math.PI]}>
                  <mesh geometry={bladeGeo} material={obsidianMat} />
                  <lineSegments geometry={bladeEdgesGeo} material={edgeMat} />
                  <mesh position={[0, 0.72, -0.044]} material={innerLiningMat}>
                    <boxGeometry args={[0.024, 1.15, 0.008]} />
                  </mesh>
                </group>
              </group>
            </group>
          );
        })}

        {/* Precision Champagne-Gold Orbital Meridian Rings */}
        <mesh ref={ringOuterRef} rotation={[1.24, 0.15, 0]}>
          <torusGeometry args={[2.12, 0.0045, 8, 96]} />
          <meshBasicMaterial color="#d6b26e" transparent opacity={0.38} />
        </mesh>
        <mesh ref={ringInnerRef} rotation={[0.45, 0.65, 0]}>
          <torusGeometry args={[1.68, 0.0035, 8, 96]} />
          <meshBasicMaterial color="#f4efe6" transparent opacity={0.22} />
        </mesh>

        {/* Subtle Architectural Champagne Dust Motes */}
        <points geometry={moteGeo}>
          <shaderMaterial
            vertexShader={MOTE_VERT}
            fragmentShader={MOTE_FRAG}
            uniforms={moteUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>
    </>
  );
}

function ArchitecturalFallback() {
  return (
    <div className="sculpture-fallback" aria-hidden="true">
      <svg viewBox="0 0 420 420" fill="none">
        <polygon points="210,24 348,210 210,396 72,210" stroke="#d6b26e" strokeWidth="1.2" opacity="0.55" />
        <polygon points="210,64 308,210 210,356 112,210" stroke="#f4efe6" strokeWidth="1" opacity="0.28" />
        <polygon points="210,130 264,210 210,290 156,210" fill="rgba(214,178,110,0.16)" stroke="#d6b26e" strokeWidth="1.4" />
        <line x1="210" y1="24" x2="210" y2="396" stroke="#d6b26e" strokeWidth="0.9" opacity="0.35" />
        <line x1="72" y1="210" x2="348" y2="210" stroke="#f4efe6" strokeWidth="0.8" opacity="0.2" />
      </svg>
    </div>
  );
}

export default function FoldSculptureCanvas({
  active,
  scrollProgressRef,
}: {
  active: boolean;
  scrollProgressRef: MutableRefObject<number>;
}) {
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();
  const dragSpinRef = useRef({ yaw: 0, pitch: 0, velX: 0, velY: 0 });
  const hoverRef = useRef(0);
  const dragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  if (reduced) return <ArchitecturalFallback />;

  return (
    <div
      className="sculpture-interactive"
      onPointerEnter={() => {
        hoverRef.current = 1;
      }}
      onPointerLeave={() => {
        hoverRef.current = 0;
        dragging.current = false;
      }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement)?.closest?.('a, button')) return;
        dragging.current = true;
        lastPos.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerMove={(e) => {
        if (!dragging.current) return;
        const dx = e.clientX - lastPos.current.x;
        const dy = e.clientY - lastPos.current.y;
        lastPos.current = { x: e.clientX, y: e.clientY };
        dragSpinRef.current.velX = dx * 0.14;
        dragSpinRef.current.velY = dy * 0.08;
      }}
      onPointerUp={() => {
        dragging.current = false;
      }}
      style={{ width: '100%', height: '100%', touchAction: 'pan-y' }}
    >
      <WebGLBoundary fallback={<ArchitecturalFallback />}>
        <Canvas
          dpr={[1, 1.25]}
          frameloop={active ? 'always' : 'demand'}
          camera={{ position: [0, 0, isMobile ? 6.4 : 5.45], fov: 42 }}
          gl={{
            antialias: !isMobile,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.12,
          }}
          style={{ width: '100%', height: '100%' }}
        >
          <FoldSculptureRig
            scrollProgressRef={scrollProgressRef}
            isMobile={isMobile}
            dragSpinRef={dragSpinRef}
            hoverRef={hoverRef}
          />
        </Canvas>
      </WebGLBoundary>
    </div>
  );
}
