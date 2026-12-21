import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useIsMobile, useReducedMotion } from '../../lib/hooks';
import { studioAudio } from '../../lib/audio';
import WebGLBoundary from './WebGLBoundary';

/* ── Shared organic 3D noise ─────────────────────────────────── */
const NOISE_GLSL = /* glsl */ `
  float waveField(vec3 p, float t) {
    float n = sin(p.x * 2.1 + t * 0.85) * cos(p.y * 2.0 - t * 0.65) * sin(p.z * 2.2 + t * 0.55);
    n += 0.5 * sin(p.x * 4.3 - t * 1.2 + p.y * 3.1) * cos(p.z * 3.7 + t * 1.0);
    n += 0.25 * cos(p.y * 7.2 + t * 1.6 - p.z * 5.4);
    return n;
  }
`;

/* ── 1. Liquid Obsidian / Molten Gold & Cyan Core Shaders ────── */
const CORE_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uCharge;
  uniform float uShock;
  uniform float uAudio;
  uniform float uCoreVisibility;
  uniform float uCubeMorph;
  uniform vec2 uMouse;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisp;
  varying float vShockBand;

  ${NOISE_GLSL}

  vec3 displace(vec3 p) {
    vec3 dir = normalize(p);
    float n = waveField(dir * 1.55, uTime);

    // Subtle architectural faceting in the Studio section
    vec3 cubeDir = dir / max(max(abs(dir.x), abs(dir.y)), abs(dir.z));
    vec3 baseP = mix(p, cubeDir * 1.08, uCubeMorph * 0.72);

    vec3 mDir = normalize(vec3(uMouse.x * 1.4, uMouse.y * 1.2, 1.0));
    float mAlign = max(0.0, dot(dir, mDir));
    float bulge = pow(mAlign, 4.0) * 0.16 * (1.0 - uCubeMorph * 0.5);

    float compress = -uCharge * 0.22 + uCharge * 0.055 * sin(p.y * 18.0 + uTime * 22.0);
    float beat = uAudio * 0.14 * (0.5 + 0.5 * sin(p.y * 5.0 + uTime * 4.0));

    float wavePos = mix(-1.3, 1.3, uShock);
    float band = exp(-pow((dir.y - wavePos) * 5.5, 2.0)) * sin(uShock * 3.14159);
    float shockBump = band * 0.26;

    float d = n * mix(0.17, 0.06, uCubeMorph) + bulge + compress + beat + shockBump;
    return (baseP + dir * d) * max(0.001, uCoreVisibility);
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
    vDisp = length(pos) - length(position) * max(0.001, uCoreVisibility);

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
  uniform float uCoreVisibility;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisp;
  varying float vShockBand;

  void main() {
    if (uCoreVisibility < 0.02) discard;

    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 R = reflect(-V, N);

    float ndotv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 2.35);

    // Anamorphic cinema key lights (warm gold upper-right + cool cyan lower-left)
    float softboxGold = smoothstep(0.58, 0.96, dot(R, normalize(vec3(0.7, 0.78, 0.5))));
    float softboxCyan = smoothstep(0.52, 0.95, dot(R, normalize(vec3(-0.78, -0.3, 0.6))));
    float anamorphicStreak = exp(-abs(R.y + 0.06) * 11.0);

    vec3 obsidian = vec3(0.018, 0.024, 0.042);
    vec3 gold = vec3(0.961, 0.725, 0.259);     // #f5b942
    vec3 copper = vec3(0.88, 0.48, 0.16);
    vec3 cyan = vec3(0.220, 0.741, 0.973);     // #38bdf8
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

    gl_FragColor = vec4(col, smoothstep(0.02, 0.35, uCoreVisibility));
  }
`;

/* ── 2. 4-Stage GPU Morphing Cinematic Particle Shaders ──────── */
const MORPH_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uCharge;
  uniform float uShock;
  uniform float uAudio;
  uniform float uScrollVel;
  uniform float uPixelRatio;
  uniform vec2 uMouse;

  uniform vec4 uWeights;
  uniform float uWorkDim;

  attribute vec3 aPosAbout;
  attribute vec3 aPosSkills;
  attribute vec3 aPosContact;
  attribute vec3 aPosDust;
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
    float wSum = max(0.0001, uWeights.x + uWeights.y + uWeights.z + uWeights.w);
    vec4 w = uWeights / wSum;

    vec3 shaped =
      position * w.x +
      aPosAbout * w.y +
      aPosSkills * w.z +
      aPosContact * w.w;

    vec3 pos = mix(shaped, aPosDust, uWorkDim);

    // Fluid cinema swirl during section transitions
    float transitionAmt = 1.0 - max(max(w.x, w.y), max(w.z, w.w));
    float swirlAngle = transitionAmt * 2.6 * (0.4 + aRandom);
    float cs = cos(swirlAngle);
    float sn = sin(swirlAngle);
    pos.xz = mat2(cs, -sn, sn, cs) * pos.xz;

    vec3 n = field(pos * 0.92 + aRandom * 0.35, uTime);
    pos += n * (0.11 + transitionAmt * 0.36 + uWorkDim * 0.16);

    // Audio-reactive gentle breathing pulse
    pos *= (1.0 + uAudio * (0.08 + aRandom * 0.12) * (1.0 - uWorkDim * 0.6));

    // Scroll-velocity streak
    pos.y += clamp(uScrollVel * 0.045, -1.4, 1.4) * (0.35 + aRandom * 0.9);

    // Cursor light-field ripple
    vec3 mouse3 = vec3(uMouse.x * 2.8, uMouse.y * 2.1, 0.9);
    float dist = length(pos.xy - mouse3.xy);
    float influence = exp(-dist * dist * 0.38) * (1.0 - uWorkDim * 0.7);
    pos += normalize(pos - mouse3 + 0.0001) * influence * 0.36;

    float heroAmt = w.x * (1.0 - uWorkDim);
    pos *= (1.0 - uCharge * heroAmt * (0.3 + aRandom * 0.14));
    pos += normalize(pos + 0.0001) * sin(uShock * 3.14159) * heroAmt * (0.95 + aRandom * 1.4);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float velBoost = min(0.5, abs(uScrollVel) * 0.03);
    float size = aSize * uPixelRatio * (1.0 + influence * 0.75 + velBoost + uAudio * 0.45 + uCharge * heroAmt * 0.5 + sin(uShock * 3.14159) * heroAmt * 0.65);
    size *= mix(1.0, 0.7, uWorkDim);
    gl_PointSize = clamp(size * (12.5 / max(1.2, -mvPos.z)), 1.4, 19.0);

    // Color grade shifts between Molten Gold and Anamorphic Ice-Cyan
    float stageCyan = w.y * 0.42 + w.z * 0.62;
    vMix = clamp(influence * 0.72 + stageCyan + smoothstep(0.25, 0.95, length(n)) * 0.32 + aRandom * 0.18, 0.0, 1.0);

    float depthFade = 0.42 + 0.58 * (1.0 - smoothstep(2.0, 8.5, -mvPos.z));
    vAlpha = depthFade * mix(0.9, 0.32, uWorkDim);
  }
`;

const MORPH_FRAG = /* glsl */ `
  varying float vMix;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;

    // Soft cinema bokeh disc
    float strength = pow(smoothstep(0.5, 0.03, d), 1.65);

    vec3 gold = vec3(0.961, 0.725, 0.259); // #f5b942
    vec3 cyan = vec3(0.220, 0.741, 0.973); // #38bdf8
    vec3 warmWhite = vec3(1.0, 0.96, 0.88);

    vec3 col = mix(gold, cyan, smoothstep(0.44, 0.94, vMix));
    col = mix(col, warmWhite, smoothstep(0.28, 0.0, d) * 0.42);

    gl_FragColor = vec4(col, strength * vAlpha);
  }
`;

/* ── Geometry generators for the 4 sculptural chapters ───────── */
function buildMorphGeometry(count: number) {
  const geo = new THREE.BufferGeometry();
  const posHero = new Float32Array(count * 3);
  const posAbout = new Float32Array(count * 3);
  const posSkills = new Float32Array(count * 3);
  const posContact = new Float32Array(count * 3);
  const posDust = new Float32Array(count * 3);
  const randoms = new Float32Array(count);
  const sizes = new Float32Array(count);

  const phi = Math.PI * (3 - Math.sqrt(5));
  const cubeEdges: [number[], number[]][] = [
    [[-1, -1, -1], [1, -1, -1]], [[1, -1, -1], [1, 1, -1]], [[1, 1, -1], [-1, 1, -1]], [[-1, 1, -1], [-1, -1, -1]],
    [[-1, -1, 1], [1, -1, 1]], [[1, -1, 1], [1, 1, 1]], [[1, 1, 1], [-1, 1, 1]], [[-1, 1, 1], [-1, -1, 1]],
    [[-1, -1, -1], [-1, -1, 1]], [[1, -1, -1], [1, -1, 1]], [[1, 1, -1], [1, 1, 1]], [[-1, 1, -1], [-1, 1, 1]],
  ];

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const tNorm = i / count;

    // 1. HERO: Golden-spiral orbital halo
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = phi * i;
    const heroR = 1.82 + (Math.random() - 0.5) * 0.46;
    posHero[i3] = Math.cos(theta) * r * heroR;
    posHero[i3 + 1] = y * heroR;
    posHero[i3 + 2] = Math.sin(theta) * r * heroR;

    // 2. STUDIO / ABOUT: Glowing architectural cube monolith
    if (i % 10 < 7) {
      const [a, b] = cubeEdges[i % 12];
      const u = Math.random();
      const s = 1.5;
      posAbout[i3] = (a[0] + (b[0] - a[0]) * u) * s + (Math.random() - 0.5) * 0.08;
      posAbout[i3 + 1] = (a[1] + (b[1] - a[1]) * u) * s + (Math.random() - 0.5) * 0.08;
      posAbout[i3 + 2] = (a[2] + (b[2] - a[2]) * u) * s + (Math.random() - 0.5) * 0.08;
    } else {
      const s = 1.2;
      posAbout[i3] = (Math.random() - 0.5) * 2 * s;
      posAbout[i3 + 1] = (Math.random() - 0.5) * 2 * s;
      posAbout[i3 + 2] = (Math.random() - 0.5) * 2 * s;
    }

    // 3. CAPABILITIES: 3D (2,3) Torus-Knot Cinema Ribbon
    const u = tNorm * Math.PI * 2 * 3;
    const pK = 2;
    const qK = 3;
    const tubeR = 1.48 + 0.54 * Math.cos(qK * u);
    const knotX = tubeR * Math.cos(pK * u);
    const knotY = tubeR * Math.sin(pK * u);
    const knotZ = 0.65 * Math.sin(qK * u);
    const ringA = Math.random() * Math.PI * 2;
    const ringRad = 0.14 + Math.random() * 0.24;
    posSkills[i3] = knotX + Math.cos(ringA) * ringRad;
    posSkills[i3 + 1] = knotY + Math.sin(ringA) * ringRad;
    posSkills[i3 + 2] = knotZ + (Math.random() - 0.5) * 0.26;

    // 4. CONTACT: Dotted World Globe with meridians
    const globeR = 1.92;
    if (i % 2 === 0) {
      const latIdx = (i % 13) - 6;
      const lat = (latIdx / 7) * (Math.PI * 0.46);
      const lon = Math.random() * Math.PI * 2;
      posContact[i3] = globeR * Math.cos(lat) * Math.cos(lon);
      posContact[i3 + 1] = globeR * Math.sin(lat);
      posContact[i3 + 2] = globeR * Math.cos(lat) * Math.sin(lon);
    } else {
      const lon = ((i % 16) / 16) * Math.PI * 2;
      const lat = (Math.random() - 0.5) * Math.PI * 0.92;
      posContact[i3] = globeR * Math.cos(lat) * Math.cos(lon);
      posContact[i3 + 1] = globeR * Math.sin(lat);
      posContact[i3 + 2] = globeR * Math.cos(lat) * Math.sin(lon);
    }

    // 5. WORK AMBIENT SPACE DUST
    posDust[i3] = (Math.random() - 0.5) * 15;
    posDust[i3 + 1] = (Math.random() - 0.5) * 9.5;
    posDust[i3 + 2] = (Math.random() - 0.5) * 7 - 2;

    randoms[i] = Math.random();
    sizes[i] = 0.8 + Math.random() * 1.95;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(posHero, 3));
  geo.setAttribute('aPosAbout', new THREE.BufferAttribute(posAbout, 3));
  geo.setAttribute('aPosSkills', new THREE.BufferAttribute(posSkills, 3));
  geo.setAttribute('aPosContact', new THREE.BufferAttribute(posContact, 3));
  geo.setAttribute('aPosDust', new THREE.BufferAttribute(posDust, 3));
  geo.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  return geo;
}

/* ── Contact Globe Golden & Cyan Signal Arcs from Lahore ─────── */
function ContactSignalArcs({ opacityRef }: { opacityRef: React.MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.Mesh>(null);

  const { arcs, beaconPos } = useMemo(() => {
    const R = 1.94;
    const toVec = (latDeg: number, lonDeg: number, r = R) => {
      const lat = (latDeg * Math.PI) / 180;
      const lon = (lonDeg * Math.PI) / 180;
      return new THREE.Vector3(r * Math.cos(lat) * Math.cos(lon), r * Math.sin(lat), r * Math.cos(lat) * Math.sin(lon));
    };

    const origin = toVec(31.5, 74.3); // Lahore, Pakistan
    const targets = [
      toVec(40.7, -74.0),  // New York
      toVec(51.5, -0.1),   // London
      toVec(25.2, 55.3),   // Dubai
      toVec(35.6, 139.7),  // Tokyo
    ];

    const built = targets.map((end, idx) => {
      const mid = origin.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(R * (1.32 + idx * 0.04));
      const curve = new THREE.QuadraticBezierCurve3(origin, mid, end);
      return new THREE.TubeGeometry(curve, 44, 0.013, 6, false);
    });

    return { arcs: built, beaconPos: origin };
  }, []);

  useEffect(() => () => arcs.forEach((g) => g.dispose()), [arcs]);

  useFrame((state) => {
    const op = opacityRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = op > 0.02;
    groupRef.current.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mat = (obj as THREE.Mesh).material as THREE.MeshBasicMaterial;
        mat.opacity = op * (obj === beaconRef.current ? 0.95 : 0.65);
      }
    });
    if (beaconRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 5) * 0.35;
      beaconRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      <mesh ref={beaconRef} position={beaconPos}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshBasicMaterial color="#f5b942" transparent opacity={0} />
      </mesh>
      {arcs.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshBasicMaterial
            color={i % 2 === 0 ? '#f5b942' : '#38bdf8'}
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ── Main Cinematic 3D Camera & Morphing Rig ─────────────────── */
function JourneyRig({ count, isMobile }: { count: number; isMobile: boolean }) {
  const stageRef = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const shockRingRef = useRef<THREE.Mesh>(null);

  const mouse = useRef(new THREE.Vector2(0, 0));
  const holding = useRef(false);
  const chargeVal = useRef(0);
  const shockVal = useRef(0);
  const shockActive = useRef(false);
  const prevScroll = useRef(0);
  const smoothVel = useRef(0);
  const contactOpacity = useRef(0);

  const anchors = useRef({ about: 900, skills: 1900, workStart: 2800, workEnd: 5200, contact: 6800 });

  useEffect(() => {
    const measure = () => {
      const topOf = (id: string, fallback: number) => {
        const el = document.getElementById(id);
        return el ? el.getBoundingClientRect().top + window.scrollY : fallback;
      };
      const workEl = document.getElementById('work');
      const workStart = workEl ? workEl.getBoundingClientRect().top + window.scrollY : 2800;
      const workEnd = workEl ? workStart + workEl.offsetHeight : 5200;

      anchors.current = {
        about: topOf('about', 900),
        skills: topOf('skills', 1900),
        workStart,
        workEnd,
        contact: topOf('contact', workEnd + 1400),
      };
    };

    measure();
    const timer = setTimeout(measure, 900);
    window.addEventListener('resize', measure);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', measure);
    };
  }, []);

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
      uScrollVel: { value: 0 },
      uCoreVisibility: { value: 1 },
      uCubeMorph: { value: 0 },
      uWorkDim: { value: 0 },
      uWeights: { value: new THREE.Vector4(1, 0, 0, 0) },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
    }),
    [],
  );

  const morphGeo = useMemo(() => buildMorphGeometry(count), [count]);
  useEffect(() => () => morphGeo.dispose(), [morphGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    uniforms.uTime.value += dt;

    // Live audio reactivity from Neon Streets Journey soundtrack!
    const audioEnergy = studioAudio.getEnergy();
    uniforms.uAudio.value = audioEnergy;

    // Scroll tracking & velocity
    const sy = window.scrollY;
    const vh = Math.max(1, window.innerHeight);
    const rawVel = sy - prevScroll.current;
    prevScroll.current = sy;
    smoothVel.current = THREE.MathUtils.lerp(smoothVel.current, rawVel, Math.min(1, dt * 8));
    uniforms.uScrollVel.value = smoothVel.current;

    const a = anchors.current;
    const focusY = sy + vh * 0.45;
    const smoothstep = (e0: number, e1: number, x: number) => {
      const k = Math.max(0, Math.min(1, (x - e0) / Math.max(1, e1 - e0)));
      return k * k * (3 - 2 * k);
    };

    const toAbout = smoothstep(a.about - vh * 0.65, a.about + vh * 0.15, focusY);
    const toSkills = smoothstep(a.skills - vh * 0.65, a.skills + vh * 0.15, focusY);
    const intoWork = smoothstep(a.workStart - vh * 0.35, a.workStart + vh * 0.25, focusY);
    const outOfWork = smoothstep(a.workEnd - vh * 0.45, a.workEnd + vh * 0.35, focusY);
    const toContact = smoothstep(a.workEnd - vh * 0.1, a.contact - vh * 0.25, focusY);

    const wHero = 1 - toAbout;
    const wAbout = toAbout * (1 - toSkills);
    const wSkills = toSkills * (1 - toContact);
    const wContact = toContact;
    const workDim = intoWork * (1 - outOfWork);

    const lerpSpeed = Math.min(1, dt * 6);
    uniforms.uWeights.value.x = THREE.MathUtils.lerp(uniforms.uWeights.value.x, wHero, lerpSpeed);
    uniforms.uWeights.value.y = THREE.MathUtils.lerp(uniforms.uWeights.value.y, wAbout, lerpSpeed);
    uniforms.uWeights.value.z = THREE.MathUtils.lerp(uniforms.uWeights.value.z, wSkills, lerpSpeed);
    uniforms.uWeights.value.w = THREE.MathUtils.lerp(uniforms.uWeights.value.w, wContact, lerpSpeed);
    uniforms.uWorkDim.value = THREE.MathUtils.lerp(uniforms.uWorkDim.value, workDim, lerpSpeed);

    const targetCoreVis = Math.max(0, wHero + wAbout * 0.58) * (1 - workDim);
    uniforms.uCoreVisibility.value = THREE.MathUtils.lerp(uniforms.uCoreVisibility.value, targetCoreVis, lerpSpeed);
    uniforms.uCubeMorph.value = THREE.MathUtils.lerp(uniforms.uCubeMorph.value, wAbout, lerpSpeed);
    contactOpacity.current = THREE.MathUtils.lerp(contactOpacity.current, wContact * (1 - workDim), lerpSpeed);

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

    // Cinematic handheld camera breathing + subtle Z dolly depth on scroll
    const baseZ = isMobile ? 7.0 : 5.6;
    const dollyZ = baseZ - wSkills * 0.35 + wAbout * 0.2 - audioEnergy * 0.25;
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, dollyZ, dt * 3);
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, Math.sin(t * 0.25) * 0.14 + mouse.current.x * 0.18, dt * 2.5);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, Math.cos(t * 0.2) * 0.1 + mouse.current.y * 0.14, dt * 2.5);
    state.camera.lookAt(0, 0, 0);

    // Stage Choreography across chapters
    const targetX = isMobile ? 0 : wHero * 0 + wAbout * 2.15 + wSkills * -1.9 + wContact * 1.95;
    const targetY = wHero * 0 + wAbout * -0.15 + wSkills * 0.1 + wContact * -0.12;
    const targetZ = wHero * 0 + wAbout * -0.45 + wSkills * -0.25 + wContact * -0.2;

    if (stageRef.current) {
      stageRef.current.position.x = THREE.MathUtils.lerp(stageRef.current.position.x, targetX, Math.min(1, dt * 4));
      stageRef.current.position.y = THREE.MathUtils.lerp(stageRef.current.position.y, targetY, Math.min(1, dt * 4));
      stageRef.current.position.z = THREE.MathUtils.lerp(stageRef.current.position.z, targetZ, Math.min(1, dt * 4));
      stageRef.current.rotation.x = THREE.MathUtils.lerp(stageRef.current.rotation.x, mouse.current.y * 0.22 + wAbout * 0.35, dt * 3);
      stageRef.current.rotation.y = THREE.MathUtils.lerp(stageRef.current.rotation.y, mouse.current.x * 0.28, dt * 3);
    }

    if (pointsRef.current) {
      pointsRef.current.rotation.y += dt * (0.14 + chargeVal.current * 0.8 + wSkills * 0.12 + audioEnergy * 0.22);
      pointsRef.current.rotation.x = THREE.MathUtils.lerp(pointsRef.current.rotation.x, wSkills * 0.35 + wContact * 0.18, dt * 3);
    }

    const ringVis = Math.max(0, (wHero + wAbout * 0.45 + wSkills * 0.72 + wContact * 0.55) * (1 - workDim));
    const ringScale = Math.max(0.01, (1 - chargeVal.current * 0.14 + audioEnergy * 0.08) * (0.75 + ringVis * 0.25));
    if (ringRef.current) {
      ringRef.current.rotation.z += dt * (0.14 + chargeVal.current * 0.7 + audioEnergy * 0.25);
      ringRef.current.rotation.x = 1.15 + Math.sin(t * 0.3) * 0.12 + wContact * 0.4;
      ringRef.current.scale.setScalar(ringScale);
      (ringRef.current.material as THREE.MeshBasicMaterial).opacity = (0.3 + audioEnergy * 0.25) * ringVis;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= dt * (0.1 + chargeVal.current * 0.5 + audioEnergy * 0.18);
      ring2Ref.current.rotation.y = 0.6 + Math.cos(t * 0.25) * 0.15;
      ring2Ref.current.scale.setScalar(ringScale);
      (ring2Ref.current.material as THREE.MeshBasicMaterial).opacity = (0.24 + audioEnergy * 0.2) * ringVis;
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
      <group ref={stageRef}>
        {/* Morphing Liquid Obsidian / Molten Gold Core */}
        <mesh>
          <icosahedronGeometry args={[1.18, 40]} />
          <shaderMaterial vertexShader={CORE_VERT} fragmentShader={CORE_FRAG} uniforms={uniforms} transparent />
        </mesh>

        {/* 4-Stage Morphing Particle Sculpture + Contact Signal Arcs */}
        <group ref={pointsRef}>
          <points geometry={morphGeo}>
            <shaderMaterial
              vertexShader={MORPH_VERT}
              fragmentShader={MORPH_FRAG}
              uniforms={uniforms}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </points>
          <ContactSignalArcs opacityRef={contactOpacity} />
        </group>

        {/* Anamorphic Gold & Cyan Orbital HUD Rings */}
        <mesh ref={ringRef} rotation={[1.15, 0.2, 0]}>
          <torusGeometry args={[2.38, 0.005, 8, 128]} />
          <meshBasicMaterial color="#f5b942" transparent opacity={0.3} />
        </mesh>
        <mesh ref={ring2Ref} rotation={[0.5, 0.8, 0]}>
          <torusGeometry args={[2.75, 0.004, 8, 128]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.24} />
        </mesh>

        {/* Shockwave Pulse Ring */}
        <mesh ref={shockRingRef} visible={false}>
          <ringGeometry args={[0.96, 1.0, 96]} />
          <meshBasicMaterial color="#f5b942" transparent opacity={0} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>

      {/* Continuous Whole-Site Floating 3D Cinema Bokeh Dust */}
      <Sparkles count={isMobile ? 35 : 75} scale={[12, 8, 8]} size={2.4} speed={0.22} opacity={0.38} color="#f5b942" />
      <Sparkles count={isMobile ? 25 : 55} scale={[13, 8, 9]} size={2.0} speed={0.18} opacity={0.32} color="#38bdf8" />
    </>
  );
}

function StaticFallback() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        background:
          'radial-gradient(circle at 50% 42%, rgba(245,185,66,0.16) 0%, rgba(56,189,248,0.08) 36%, transparent 66%)',
      }}
    />
  );
}

export default function ScrollJourneyCanvas() {
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();

  if (reduced) return <StaticFallback />;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    >
      <WebGLBoundary fallback={<StaticFallback />}>
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, isMobile ? 7.0 : 5.6], fov: 45 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          style={{ width: '100%', height: '100%' }}
        >
          <fog attach="fog" args={['#05060a', 7, 19]} />
          <JourneyRig count={isMobile ? 1500 : 4000} isMobile={isMobile} />
        </Canvas>
      </WebGLBoundary>
    </div>
  );
}
