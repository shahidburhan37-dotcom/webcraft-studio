import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useIsMobile, useReducedMotion } from '../../lib/hooks';
import { studioAudio } from '../../lib/audio';
import WebGLBoundary from './WebGLBoundary';

const NOISE_GLSL = /* glsl */ `
  float waveField(vec3 p, float t) {
    float n = sin(p.x * 2.1 + t * 0.85) * cos(p.y * 2.0 - t * 0.65) * sin(p.z * 2.2 + t * 0.55);
    n += 0.5 * sin(p.x * 4.3 - t * 1.2 + p.y * 3.1) * cos(p.z * 3.7 + t * 1.0);
    n += 0.25 * cos(p.y * 7.2 + t * 1.6 - p.z * 5.4);
    return n;
  }
`;

const CORE_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uCharge;
  uniform float uShock;
  uniform float uAudio;
  uniform vec2 uMouse;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisp;
  varying float vShockBand;

  ${NOISE_GLSL}

  vec3 displace(vec3 p) {
    vec3 dir = normalize(p);
    float n = waveField(dir * 1.55, uTime);

    vec3 mDir = normalize(vec3(uMouse.x * 1.4, uMouse.y * 1.2, 1.0));
    float mAlign = max(0.0, dot(dir, mDir));
    float bulge = pow(mAlign, 4.0) * 0.16;

    float compress = -uCharge * 0.22 + uCharge * 0.055 * sin(p.y * 18.0 + uTime * 22.0);
    float beat = uAudio * 0.16 * (0.5 + 0.5 * sin(p.y * 5.0 + uTime * 4.0));

    float wavePos = mix(-1.3, 1.3, uShock);
    float band = exp(-pow((dir.y - wavePos) * 5.5, 2.0)) * sin(uShock * 3.14159);
    float shockBump = band * 0.26;

    float d = n * 0.17 + bulge + compress + beat + shockBump;
    return p + dir * d;
  }

  void main() {
    vec3 pos = displace(position);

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
  uniform float uAudio;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisp;
  varying float vShockBand;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 R = reflect(-V, N);

    float ndotv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 2.35);

    float softboxGold = smoothstep(0.58, 0.96, dot(R, normalize(vec3(0.7, 0.78, 0.5))));
    float softboxCyan = smoothstep(0.52, 0.95, dot(R, normalize(vec3(-0.78, -0.3, 0.6))));
    float anamorphicStreak = exp(-abs(R.y + 0.06) * 11.0);

    vec3 obsidian = vec3(0.018, 0.024, 0.042);
    vec3 gold = vec3(0.961, 0.725, 0.259);
    vec3 copper = vec3(0.88, 0.48, 0.16);
    vec3 cyan = vec3(0.220, 0.741, 0.973);
    vec3 pearl = vec3(1.0, 0.96, 0.88);

    float iri = 0.5 + 0.5 * sin(N.x * 2.8 + N.y * 2.4 + vDisp * 6.0 + uTime * 0.6);
    vec3 rimCol = mix(gold, cyan, smoothstep(0.28, 0.82, iri));

    vec3 col = obsidian;
    col += mix(gold, pearl, 0.45) * softboxGold * 0.9;
    col += cyan * softboxCyan * 0.65;
    col += mix(cyan, gold, 0.5) * anamorphicStreak * 0.28;
    col += rimCol * fresnel * (1.35 + uCharge * 1.15 + uAudio * 0.95);
    col += copper * smoothstep(0.05, 0.22, vDisp) * 0.35;
    col += mix(gold, pearl, 0.55) * vShockBand * 2.0;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const PARTICLE_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uCharge;
  uniform float uShock;
  uniform float uAudio;
  uniform float uPixelRatio;
  uniform vec2 uMouse;

  attribute float aRandom;
  attribute float aSize;

  varying float vMix;
  varying float vAlpha;

  vec3 field(vec3 p, float t) {
    float x = sin(p.y * 2.1 + t * 0.8) * cos(p.z * 1.7 - t * 0.6);
    float y = sin(p.z * 2.3 - t * 0.7) * cos(p.x * 1.9 + t * 0.5);
    float z = sin(p.x * 1.8 + t * 0.9) * cos(p.y * 2.2 - t * 0.45);
    return vec3(x, y, z);
  }

  void main() {
    vec3 pos = position;
    vec3 dir = normalize(pos);

    vec3 n = field(pos * 1.05 + aRandom * 0.35, uTime);
    pos += dir * (dot(n, dir) * (0.2 + 0.1 * sin(uTime * 0.8 + aRandom * 6.2831)));
    pos += n * 0.14;

    pos *= (1.0 + uAudio * (0.09 + aRandom * 0.14));

    vec3 mouse3 = vec3(uMouse.x * 2.6, uMouse.y * 2.0, 0.9);
    float dist = length(pos.xy - mouse3.xy);
    float influence = exp(-dist * dist * 0.4);
    pos += normalize(pos - mouse3 + 0.0001) * influence * 0.42;

    pos *= (1.0 - uCharge * (0.32 + aRandom * 0.14));
    pos += dir * sin(uShock * 3.14159) * (0.95 + aRandom * 1.4);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float size = aSize * uPixelRatio * (1.0 + influence * 0.8 + uAudio * 0.45 + uCharge * 0.5 + sin(uShock * 3.14159) * 0.65);
    gl_PointSize = clamp(size * (12.5 / max(1.2, -mvPos.z)), 1.4, 19.0);

    vMix = clamp(influence * 0.78 + smoothstep(0.22, 0.95, length(n)) * 0.38 + aRandom * 0.2, 0.0, 1.0);
    vAlpha = 0.46 + 0.54 * (1.0 - smoothstep(2.0, 6.8, -mvPos.z));
  }
`;

const PARTICLE_FRAG = /* glsl */ `
  varying float vMix;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;

    float strength = pow(smoothstep(0.5, 0.03, d), 1.65);

    vec3 gold = vec3(0.961, 0.725, 0.259);
    vec3 cyan = vec3(0.220, 0.741, 0.973);
    vec3 warmWhite = vec3(1.0, 0.96, 0.88);

    vec3 col = mix(gold, cyan, smoothstep(0.45, 0.94, vMix));
    col = mix(col, warmWhite, smoothstep(0.28, 0.0, d) * 0.42);

    gl_FragColor = vec4(col, strength * vAlpha);
  }
`;

function HeroCore({ count, isMobile }: { count: number; isMobile: boolean }) {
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
      if (window.scrollY > window.innerHeight * 0.75) return;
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

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uCharge: { value: 0 },
      uShock: { value: 0 },
      uAudio: { value: 0 },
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
      const radius = 1.82 + (Math.random() - 0.5) * 0.46;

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
    const t = state.clock.elapsedTime;
    uniforms.uTime.value += dt;

    const audioEnergy = studioAudio.getEnergy();
    uniforms.uAudio.value = audioEnergy;
    uniforms.uMouse.value.lerp(mouse.current, Math.min(1, dt * 5));

    const targetCharge = holding.current ? 1 : 0;
    chargeVal.current = THREE.MathUtils.lerp(chargeVal.current, targetCharge, Math.min(1, dt * (holding.current ? 4.5 : 10)));
    uniforms.uCharge.value = chargeVal.current;

    if (shockActive.current) {
      shockVal.current += dt * 1.15;
      if (shockVal.current >= 1) {
        shockVal.current = 0;
        shockActive.current = false;
      }
    }
    uniforms.uShock.value = shockVal.current;

    const baseZ = isMobile ? 6.9 : 5.5;
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, baseZ - audioEnergy * 0.25, dt * 3);
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, Math.sin(t * 0.28) * 0.14 + mouse.current.x * 0.2, dt * 2.5);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, Math.cos(t * 0.22) * 0.1 + mouse.current.y * 0.14, dt * 2.5);
    state.camera.lookAt(0, 0, 0);

    if (groupRef.current) {
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, mouse.current.y * 0.24, dt * 3);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, mouse.current.x * 0.3, dt * 3);
    }
    if (pointsRef.current) {
      pointsRef.current.rotation.y += dt * (0.14 + chargeVal.current * 0.85 + audioEnergy * 0.25);
    }

    const s = Math.max(0.01, 1 - chargeVal.current * 0.14 + audioEnergy * 0.08);
    if (ringRef.current) {
      ringRef.current.rotation.z += dt * (0.14 + chargeVal.current * 0.7 + audioEnergy * 0.25);
      ringRef.current.rotation.x = 1.15 + Math.sin(t * 0.3) * 0.12;
      ringRef.current.scale.setScalar(s);
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= dt * (0.1 + chargeVal.current * 0.5 + audioEnergy * 0.18);
      ring2Ref.current.rotation.y = 0.6 + Math.cos(t * 0.25) * 0.15;
      ring2Ref.current.scale.setScalar(s);
    }

    if (shockRingRef.current) {
      const mat = shockRingRef.current.material as THREE.MeshBasicMaterial;
      if (shockActive.current) {
        const p = shockVal.current;
        shockRingRef.current.visible = true;
        shockRingRef.current.scale.setScalar(1.1 + p * 3.6);
        mat.opacity = Math.sin(p * Math.PI) * 0.75;
      } else {
        shockRingRef.current.visible = false;
        mat.opacity = 0;
      }
    }
  });

  return (
    <>
      <group ref={groupRef}>
        <mesh>
          <icosahedronGeometry args={[1.18, 42]} />
          <shaderMaterial vertexShader={CORE_VERT} fragmentShader={CORE_FRAG} uniforms={uniforms} />
        </mesh>
        <points ref={pointsRef} geometry={particleGeo}>
          <shaderMaterial
            vertexShader={PARTICLE_VERT}
            fragmentShader={PARTICLE_FRAG}
            uniforms={uniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
        <mesh ref={ringRef} rotation={[1.15, 0.2, 0]}>
          <torusGeometry args={[2.38, 0.005, 8, 128]} />
          <meshBasicMaterial color="#f5b942" transparent opacity={0.34} />
        </mesh>
        <mesh ref={ring2Ref} rotation={[0.5, 0.8, 0]}>
          <torusGeometry args={[2.75, 0.004, 8, 128]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.26} />
        </mesh>
        <mesh ref={shockRingRef} visible={false}>
          <ringGeometry args={[0.96, 1.0, 96]} />
          <meshBasicMaterial color="#f5b942" transparent opacity={0} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>
      <Sparkles count={isMobile ? 28 : 55} scale={[10, 6.5, 6]} size={2.2} speed={0.25} opacity={0.45} color="#f5b942" />
      <Sparkles count={isMobile ? 20 : 40} scale={[11, 6.5, 7]} size={1.8} speed={0.2} opacity={0.35} color="#38bdf8" />
    </>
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
          'radial-gradient(circle at 50% 48%, rgba(245,185,66,0.18) 0%, rgba(56,189,248,0.09) 34%, transparent 64%)',
      }}
    />
  );
}

export default function HeroCanvas({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();

  if (reduced) return <StaticFallback />;

  return (
    <WebGLBoundary fallback={<StaticFallback />}>
      <Canvas
        dpr={[1, 1.5]}
        frameloop={active ? 'always' : 'demand'}
        camera={{ position: [0, 0, isMobile ? 6.9 : 5.5], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ width: '100%', height: '100%' }}
      >
        <HeroCore count={isMobile ? 1600 : 4200} isMobile={isMobile} />
      </Canvas>
    </WebGLBoundary>
  );
}
