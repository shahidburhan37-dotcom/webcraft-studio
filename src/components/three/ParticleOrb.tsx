import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MotionValue } from 'motion/react';
import { useIsMobile, useReducedMotion } from '../../lib/hooks';
import WebGLBoundary from './WebGLBoundary';

/* ── Shared organic 3D noise helpers ─────────────────────────── */
const NOISE_GLSL = /* glsl */ `
  float waveField(vec3 p, float t) {
    float n = sin(p.x * 2.1 + t * 0.9) * cos(p.y * 2.0 - t * 0.7) * sin(p.z * 2.2 + t * 0.6);
    n += 0.5 * sin(p.x * 4.3 - t * 1.3 + p.y * 3.1) * cos(p.z * 3.7 + t * 1.1);
    n += 0.25 * cos(p.y * 7.2 + t * 1.8 - p.z * 5.4);
    return n;
  }
`;

/* ── 1. Liquid Obsidian/Chrome Core Shaders ──────────────────── */
const CORE_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uCharge;
  uniform float uShock;
  uniform vec2 uMouse;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisp;
  varying float vShockBand;

  ${NOISE_GLSL}

  vec3 displace(vec3 p) {
    vec3 dir = normalize(p);
    float n = waveField(dir * 1.55, uTime);

    // Mouse attraction bulge
    vec3 mDir = normalize(vec3(uMouse.x * 1.4, uMouse.y * 1.2, 1.0));
    float mAlign = max(0.0, dot(dir, mDir));
    float bulge = pow(mAlign, 4.0) * 0.16;

    // Hold-to-charge compresses sphere with high-frequency tremor
    float compress = -uCharge * 0.22 + uCharge * 0.055 * sin(p.y * 18.0 + uTime * 22.0);

    // Shockwave ring travelling from pole to pole on release
    float wavePos = mix(-1.3, 1.3, uShock);
    float band = exp(-pow((dir.y - wavePos) * 5.5, 2.0)) * sin(uShock * 3.14159);
    float shockBump = band * 0.24;

    // Shrink slightly as hero scrolls away
    float scrollScale = max(0.15, 1.0 - uScroll * 0.65);

    float d = (n * 0.16 + bulge + compress + shockBump);
    return (p + dir * d) * scrollScale;
  }

  void main() {
    vec3 pos = displace(position);

    // Finite-difference normal so specular highlights track liquid ripples accurately
    float eps = 0.02;
    vec3 tangent = normalize(cross(normal, abs(normal.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
    vec3 bitangent = normalize(cross(normal, tangent));
    vec3 pT = displace(position + tangent * eps);
    vec3 pB = displace(position + bitangent * eps);
    vec3 newNormal = normalize(cross(pT - pos, pB - pos));

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos.xyz;
    vNormal = normalize(mat3(modelMatrix) * newNormal);
    vDisp = length(pos) - length(position);

    vec3 dir = normalize(position);
    float wavePos = mix(-1.3, 1.3, uShock);
    vShockBand = exp(-pow((dir.y - wavePos) * 6.0, 2.0)) * sin(uShock * 3.14159);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const CORE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uCharge;
  uniform float uScroll;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisp;
  varying float vShockBand;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 R = reflect(-V, N);

    // Fresnel for liquid chrome + iridescent neon rim
    float ndotv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 2.6);

    // Procedural studio softbox reflections (zero external HDRI needed)
    float softbox1 = smoothstep(0.62, 0.96, dot(R, normalize(vec3(0.65, 0.8, 0.5))));
    float softbox2 = smoothstep(0.55, 0.95, dot(R, normalize(vec3(-0.75, -0.35, 0.6))));
    float horizon = exp(-abs(R.y + 0.12) * 7.5);

    vec3 obsidian = vec3(0.025, 0.027, 0.035);
    vec3 chrome = vec3(0.88, 0.92, 0.98);
    vec3 lime = vec3(0.776, 1.0, 0.239);     // #c6ff3d
    vec3 violet = vec3(0.545, 0.361, 0.965); // #8b5cf6

    // Iridescent mix driven by normal + displacement + time
    float iri = 0.5 + 0.5 * sin(N.x * 3.0 + N.y * 2.5 + vDisp * 6.0 + uTime * 0.7);
    vec3 rimCol = mix(lime, violet, smoothstep(0.25, 0.85, iri));

    vec3 col = obsidian;
    col += chrome * softbox1 * 0.75;
    col += violet * softbox2 * 0.55;
    col += mix(violet, lime, 0.55) * horizon * 0.22;
    col += rimCol * fresnel * (1.25 + uCharge * 1.1);

    // Subtle glowing ridge highlight + shockwave energy band
    col += lime * smoothstep(0.08, 0.25, vDisp) * 0.28;
    col += mix(lime, vec3(1.0), 0.45) * vShockBand * 1.9;

    float alpha = clamp(1.0 - uScroll * 0.85, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

/* ── 2. Outer Particle Cloud Shaders ─────────────────────────── */
const PARTICLE_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uCharge;
  uniform float uShock;
  uniform vec2 uMouse;
  uniform float uPixelRatio;

  attribute float aRandom;
  attribute float aSize;

  varying float vMix;
  varying float vAlpha;

  vec3 field(vec3 p, float t) {
    float x = sin(p.y * 2.1 + t * 0.9) * cos(p.z * 1.7 - t * 0.7);
    float y = sin(p.z * 2.3 - t * 0.8) * cos(p.x * 1.9 + t * 0.6);
    float z = sin(p.x * 1.8 + t * 1.0) * cos(p.y * 2.2 - t * 0.5);
    return vec3(x, y, z);
  }

  void main() {
    vec3 pos = position;
    vec3 dir = normalize(pos);

    // Organic orbital turbulence
    vec3 n = field(pos * 1.15 + aRandom * 0.4, uTime);
    float breath = 0.20 + 0.12 * sin(uTime * 0.8 + aRandom * 6.2831);
    pos += dir * (dot(n, dir) * breath);
    pos += n * 0.14;

    // Cursor repulsion ripple
    vec3 mouse3 = vec3(uMouse.x * 2.6, uMouse.y * 2.0, 0.9);
    float dist = length(pos.xy - mouse3.xy);
    float influence = exp(-dist * dist * 0.42);
    pos += normalize(pos - mouse3 + 0.0001) * influence * 0.42;

    // Hold-to-charge pulls particles inward like a gravity well
    pos *= (1.0 - uCharge * (0.32 + aRandom * 0.14));

    // Shockwave blasts particles outward radially when released
    float shockForce = sin(uShock * 3.14159) * (0.9 + aRandom * 1.35);
    pos += dir * shockForce;

    // Scroll burst
    float burst = uScroll * (2.0 + aRandom * 2.8);
    pos += dir * burst;
    pos.y += uScroll * 0.85;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float size = aSize * uPixelRatio * (1.0 + influence * 0.8 + uCharge * 0.5 + sin(uShock * 3.14159) * 0.7) * (1.0 - uScroll * 0.35);
    gl_PointSize = clamp(size * (12.0 / max(1.0, -mvPos.z)), 1.5, 19.0);

    vMix = clamp(influence * 0.85 + smoothstep(0.2, 0.95, length(n)) * 0.4 + aRandom * 0.18 - uCharge * 0.25, 0.0, 1.0);
    vAlpha = (0.45 + 0.55 * (1.0 - smoothstep(2.0, 6.4, -mvPos.z))) * (1.0 - uScroll * 0.72);
  }
`;

const PARTICLE_FRAG = /* glsl */ `
  varying float vMix;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;

    float strength = pow(smoothstep(0.5, 0.04, d), 1.65);

    vec3 lime = vec3(0.776, 1.0, 0.239);
    vec3 violet = vec3(0.545, 0.361, 0.965);
    vec3 hot = vec3(0.96, 1.0, 0.88);

    vec3 col = mix(lime, violet, smoothstep(0.48, 0.96, vMix));
    col = mix(col, hot, smoothstep(0.32, 0.0, d) * 0.4);

    gl_FragColor = vec4(col, strength * vAlpha);
  }
`;

function OrbCore({ count, scrollProgress }: { count: number; scrollProgress: MotionValue<number> }) {
  const groupRef = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const shockRingRef = useRef<THREE.Mesh>(null);

  const mouse = useRef(new THREE.Vector2(0, 0));
  const holding = useRef(false);
  const chargeVal = useRef(0);
  const shockVal = useRef(0);
  const shockActive = useRef(false);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    const onDown = (e: PointerEvent) => {
      // Ignore clicks on buttons/links so UI stays crisp
      if ((e.target as HTMLElement)?.closest?.('a, button, input, textarea')) return;
      holding.current = true;
    };
    const onUp = () => {
      if (!holding.current) return;
      holding.current = false;
      shockActive.current = true;
      shockVal.current = 0.001;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  const sharedUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uCharge: { value: 0 },
      uShock: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
    }),
    [],
  );

  const particleGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const randoms = new Float32Array(count);
    const sizes = new Float32Array(count);

    const phi = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = phi * i;
      const radius = 1.78 + (Math.random() - 0.5) * 0.42;

      positions[i * 3] = Math.cos(theta) * r * radius;
      positions[i * 3 + 1] = y * radius;
      positions[i * 3 + 2] = Math.sin(theta) * r * radius;

      randoms[i] = Math.random();
      sizes[i] = 0.8 + Math.random() * 1.95;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    return geo;
  }, [count]);

  useEffect(() => () => particleGeo.dispose(), [particleGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    sharedUniforms.uTime.value += dt;

    // Scroll uniform
    const targetScroll = scrollProgress.get();
    sharedUniforms.uScroll.value += (targetScroll - sharedUniforms.uScroll.value) * Math.min(1, dt * 8);
    sharedUniforms.uMouse.value.lerp(mouse.current, Math.min(1, dt * 5));

    // Hold-to-charge & release shockwave envelope
    const targetCharge = holding.current ? 1 : 0;
    chargeVal.current = THREE.MathUtils.lerp(chargeVal.current, targetCharge, Math.min(1, dt * (holding.current ? 4.5 : 10)));
    sharedUniforms.uCharge.value = chargeVal.current;

    if (shockActive.current) {
      shockVal.current += dt * 1.15;
      if (shockVal.current >= 1) {
        shockVal.current = 0;
        shockActive.current = false;
      }
    }
    sharedUniforms.uShock.value = shockVal.current;

    // Gentle orbital motion + mouse parallax
    if (groupRef.current) {
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, mouse.current.y * 0.24, dt * 3);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, mouse.current.x * 0.3, dt * 3);
    }

    if (pointsRef.current) {
      pointsRef.current.rotation.y += dt * (0.14 + chargeVal.current * 0.85);
    }

    const s = Math.max(0.01, 1 + sharedUniforms.uScroll.value * 0.9 - chargeVal.current * 0.14);
    if (ringRef.current) {
      ringRef.current.rotation.z += dt * (0.14 + chargeVal.current * 0.7);
      ringRef.current.rotation.x = 1.15 + Math.sin(state.clock.elapsedTime * 0.3) * 0.12;
      ringRef.current.scale.setScalar(s);
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= dt * (0.1 + chargeVal.current * 0.5);
      ring2Ref.current.rotation.y = 0.6 + Math.cos(state.clock.elapsedTime * 0.25) * 0.15;
      ring2Ref.current.scale.setScalar(s);
    }

    // Expanding 3D shockwave ring on release
    if (shockRingRef.current) {
      const mat = shockRingRef.current.material as THREE.MeshBasicMaterial;
      if (shockActive.current) {
        const p = shockVal.current;
        shockRingRef.current.visible = true;
        shockRingRef.current.scale.setScalar(1.1 + p * 3.4);
        mat.opacity = Math.sin(p * Math.PI) * 0.65;
      } else {
        shockRingRef.current.visible = false;
        mat.opacity = 0;
      }
    }
  });

  return (
    <group ref={groupRef}>
      {/* Morphing Liquid Obsidian/Chrome Core */}
      <mesh>
        <icosahedronGeometry args={[1.18, 42]} />
        <shaderMaterial vertexShader={CORE_VERT} fragmentShader={CORE_FRAG} uniforms={sharedUniforms} transparent />
      </mesh>

      {/* Outer GPU Particle Shell */}
      <points ref={pointsRef} geometry={particleGeo}>
        <shaderMaterial
          vertexShader={PARTICLE_VERT}
          fragmentShader={PARTICLE_FRAG}
          uniforms={sharedUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Orbital HUD Rings */}
      <mesh ref={ringRef} rotation={[1.15, 0.2, 0]}>
        <torusGeometry args={[2.38, 0.0045, 8, 128]} />
        <meshBasicMaterial color="#c6ff3d" transparent opacity={0.28} />
      </mesh>
      <mesh ref={ring2Ref} rotation={[0.5, 0.8, 0]}>
        <torusGeometry args={[2.72, 0.0035, 8, 128]} />
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.22} />
      </mesh>

      {/* Shockwave Pulse Ring */}
      <mesh ref={shockRingRef} visible={false}>
        <ringGeometry args={[0.96, 1.0, 96]} />
        <meshBasicMaterial color="#c6ff3d" transparent opacity={0} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  );
}

function StaticFallback() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'radial-gradient(circle at 50% 48%, rgba(198,255,61,0.16) 0%, rgba(139,92,246,0.08) 32%, transparent 62%)',
      }}
    />
  );
}

export default function ParticleOrb({
  active,
  scrollProgress,
}: {
  active: boolean;
  scrollProgress: MotionValue<number>;
}) {
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();

  if (reduced) return <StaticFallback />;

  return (
    <WebGLBoundary fallback={<StaticFallback />}>
      <Canvas
        dpr={[1, 1.5]}
        frameloop={active ? 'always' : 'demand'}
        camera={{ position: [0, 0, 5.5], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ width: '100%', height: '100%' }}
      >
        <OrbCore count={isMobile ? 1600 : 4200} scrollProgress={scrollProgress} />
      </Canvas>
    </WebGLBoundary>
  );
}
