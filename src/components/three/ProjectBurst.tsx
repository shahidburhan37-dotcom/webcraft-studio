import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber';
import { MeshReflectorMaterial, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import type { MotionValue } from 'motion/react';
import type { ProjectWithImages } from '../../data/projects';
import { studioAudio } from '../../lib/audio';
import WebGLBoundary from './WebGLBoundary';

/* ── Curved Cinema Card Shaders (bend + rounded corners + glass sheen) ── */
const CARD_VERT = /* glsl */ `
  uniform float uBend;
  uniform float uVelocity;
  uniform float uHover;

  varying vec2 vUv;
  varying float vBendShade;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Smooth cinema screen curvature along X
    float nx = pos.x / 1.28;
    float curve = -nx * nx * uBend;
    pos.z += curve;

    // Subtle physical lean when user drags the starburst rapidly
    pos.z += sin(uv.x * 3.14159) * clamp(uVelocity * 0.08, -0.25, 0.25);

    // Subtle lift when hovered
    pos.z += uHover * 0.08;

    vBendShade = nx;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const CARD_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uHover;
  uniform float uDim;
  uniform float uTime;

  varying vec2 vUv;
  varying float vBendShade;

  // Signed distance box for crisp rounded corners
  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    // Aspect-corrected UVs centered at 0 (card is 2.55 x 1.6 -> ratio ~1.59)
    vec2 aspect = vec2(1.59375, 1.0);
    vec2 p = (vUv - 0.5) * aspect;
    float d = sdRoundedBox(p, aspect * 0.5, 0.075);

    if (d > 0.0) discard;

    // Sample website screenshot / HUD card texture
    vec4 tex = texture2D(uMap, vUv);
    vec3 col = tex.rgb;

    // Subtle curved-glass specular highlight sweeping diagonally (warm gold/pearl)
    float sweepPos = fract(uTime * 0.14 + uHover * 0.35) * 2.4 - 0.7;
    float sheen = exp(-pow((vUv.x * 0.8 + vUv.y * 0.5 - sweepPos) * 7.0, 2.0));
    col += vec3(1.0, 0.92, 0.75) * sheen * (0.06 + uHover * 0.18);

    // Subtle edge bevel shading from curvature
    col *= 1.0 - abs(vBendShade) * 0.08;

    // Dim unfocused cards slightly when another card is hovered
    col *= mix(1.0, 0.52, uDim);

    // Crisp rim border: faint hairline normally, molten cinema gold on hover
    float border = smoothstep(-0.022, -0.004, d);
    vec3 borderCol = mix(vec3(1.0, 1.0, 1.0) * 0.22, vec3(0.961, 0.725, 0.259), uHover);
    col = mix(col, borderCol, border * (0.35 + uHover * 0.65));

    // Antialiased outer alpha edge
    float alpha = smoothstep(0.0, -0.008, d);
    gl_FragColor = vec4(col, alpha);
  }
`;

/** Creates a high-contrast procedural HUD card texture for projects without a captured screenshot yet. */
function makePlaceholderTexture(project: ProjectWithImages, index: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 600;
  const ctx = canvas.getContext('2d')!;
  const hue = project.hue ?? 80;

  ctx.fillStyle = '#0d0d10';
  ctx.fillRect(0, 0, 960, 600);

  const g1 = ctx.createRadialGradient(720, 140, 20, 720, 140, 480);
  g1.addColorStop(0, `hsla(${hue}, 95%, 60%, 0.6)`);
  g1.addColorStop(1, 'transparent');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, 960, 600);

  const g2 = ctx.createRadialGradient(160, 520, 20, 160, 520, 420);
  g2.addColorStop(0, `hsla(${(hue + 140) % 360}, 85%, 55%, 0.38)`);
  g2.addColorStop(1, 'transparent');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, 960, 600);

  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 960; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 600);
    ctx.stroke();
  }
  for (let y = 0; y < 600; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(960, y);
    ctx.stroke();
  }

  // Mock browser chrome bar
  ctx.fillStyle = 'rgba(18, 18, 22, 0.92)';
  ctx.fillRect(0, 0, 960, 48);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.moveTo(0, 48);
  ctx.lineTo(960, 48);
  ctx.stroke();

  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(28 + i * 22, 24, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#8a8a96';
  ctx.font = '500 18px monospace';
  ctx.fillText(project.url.replace(/^https?:\/\//, ''), 110, 30);

  ctx.fillStyle = '#c6ff3d';
  ctx.font = '700 22px monospace';
  ctx.fillText(`[ WORK / 00${index + 1} ]`, 56, 130);

  ctx.fillStyle = '#f4f4f7';
  ctx.font = '700 84px sans-serif';
  ctx.fillText(project.title.toUpperCase(), 54, 410);

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '500 22px monospace';
  ctx.fillText(`${project.tech.join(' · ')}   —   ${project.year}`, 56, 470);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

interface CardProps {
  project: ProjectWithImages;
  index: number;
  total: number;
  scrollProgress: MotionValue<number>;
  hoveredIndex: number | null;
  dragSpin: React.MutableRefObject<{ angle: number; velocity: number }>;
  onHover: (i: number | null) => void;
  onSelect: (slug: string) => void;
}

function CurvedCard({ project, index, total, scrollProgress, hoveredIndex, dragSpin, onHover, onSelect }: CardProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [texture, setTexture] = useState<THREE.Texture>(() => makePlaceholderTexture(project, index));

  const uniforms = useMemo(
    () => ({
      uMap: { value: texture },
      uBend: { value: 0.24 },
      uVelocity: { value: 0 },
      uHover: { value: 0 },
      uDim: { value: 0 },
      uTime: { value: index * 1.7 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    uniforms.uMap.value = texture;
  }, [texture, uniforms]);

  useEffect(() => {
    if (!project.image) return;
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      project.image,
      (loaded) => {
        if (!active) {
          loaded.dispose();
          return;
        }
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.anisotropy = 4;
        setTexture((prev) => {
          prev.dispose();
          return loaded;
        });
      },
      undefined,
      () => {},
    );
    return () => {
      active = false;
    };
  }, [project.image]);

  useEffect(() => () => texture.dispose(), [texture]);

  const angle = (index / total) * Math.PI * 2;
  const isHovered = hoveredIndex === index;
  const isOtherHovered = hoveredIndex !== null && hoveredIndex !== index;

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const dt = Math.min(delta, 0.05);
    const p = scrollProgress.get();
    const t = state.clock.elapsedTime;

    uniforms.uTime.value = t + index * 1.3;
    uniforms.uVelocity.value = THREE.MathUtils.lerp(uniforms.uVelocity.value, dragSpin.current.velocity, dt * 8);
    uniforms.uHover.value = THREE.MathUtils.lerp(uniforms.uHover.value, isHovered ? 1 : 0, dt * 8);
    uniforms.uDim.value = THREE.MathUtils.lerp(uniforms.uDim.value, isOtherHovered ? 1 : 0, dt * 7);
    uniforms.uBend.value = THREE.MathUtils.lerp(uniforms.uBend.value, 0.26 - p * 0.08 + (isHovered ? -0.1 : 0), dt * 6);

    const baseRadius = 1.2 + p * 3.15;
    const hoverPush = isHovered ? 0.65 : 0;
    const r = baseRadius + hoverPush;

    const targetX = Math.cos(angle) * r;
    const targetZ = Math.sin(angle) * r;
    const targetY = 0.22 + Math.sin(t * 1.05 + index * 1.3) * 0.12 + (isHovered ? 0.24 : 0) - p * 0.15;

    meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, targetX, dt * 6);
    meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, targetY, dt * 6);
    meshRef.current.position.z = THREE.MathUtils.lerp(meshRef.current.position.z, targetZ, dt * 6);

    const targetRotY = -angle + Math.PI * 0.14 * (1 - p) + Math.PI * 0.5 * p;
    const targetRotZ = (index % 2 === 0 ? 1 : -1) * 0.14 * (1 - p) * (isHovered ? 0.15 : 1);
    const targetRotX = Math.sin(angle) * 0.1 * (1 - p) * (isHovered ? 0.1 : 1);

    meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, targetRotY, dt * 6);
    meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, targetRotZ, dt * 6);
    meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, targetRotX, dt * 6);

    const targetScale = (isHovered ? 1.14 : 1.0) * (1 + p * 0.16);
    meshRef.current.scale.setScalar(THREE.MathUtils.lerp(meshRef.current.scale.x, targetScale, dt * 7));
  });

  return (
    <mesh
      ref={meshRef}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        onHover(index);
      }}
      onPointerOut={() => onHover(null)}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onSelect(project.slug);
      }}
    >
      <planeGeometry args={[2.55, 1.6, 28, 12]} />
      <shaderMaterial
        vertexShader={CARD_VERT}
        fragmentShader={CARD_FRAG}
        uniforms={uniforms}
        side={THREE.DoubleSide}
        transparent
      />
    </mesh>
  );
}

function BurstRig({
  projects,
  isMobile,
  scrollProgress,
  dragSpin,
  onSelect,
  onHoverProject,
}: {
  projects: ProjectWithImages[];
  isMobile: boolean;
  scrollProgress: MotionValue<number>;
  dragSpin: React.MutableRefObject<{ angle: number; velocity: number }>;
  onSelect: (slug: string) => void;
  onHoverProject: (project: ProjectWithImages | null) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState<number | null>(null);

  const cards = useMemo(() => {
    if (projects.length >= 6) return projects;
    if (projects.length === 3) return [...projects, ...projects];
    const out: ProjectWithImages[] = [];
    while (out.length < 8) out.push(...projects);
    return out.slice(0, 8);
  }, [projects]);

  const handleHover = (i: number | null) => {
    setHovered(i);
    onHoverProject(i === null ? null : cards[i]);
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollProgress.get();

    dragSpin.current.angle += dragSpin.current.velocity * dt;
    dragSpin.current.velocity *= Math.pow(0.06, dt);

    // Gently slow auto-spin when inspecting a card
    if (groupRef.current) {
      const spinRate = hovered !== null ? 0.05 : 0.2;
      groupRef.current.rotation.y += dt * spinRate + dragSpin.current.velocity * dt * 0.45;
      // Add scroll rotation cleanly via a small offset
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, 0.16 - p * 0.14, dt * 4);
    }

    if (coreRef.current) {
      const beat = studioAudio.getEnergy();
      coreRef.current.rotation.y -= dt * (0.6 + beat * 0.8);
      coreRef.current.rotation.x += dt * 0.35;
      const coreScale = (hovered !== null ? 1.25 : 1.0) + beat * 0.22;
      coreRef.current.scale.setScalar(THREE.MathUtils.lerp(coreRef.current.scale.x, coreScale, dt * 6));
    }

    // Subtle camera focus zoom when hovering a project (pulled back cleanly on mobile portrait)
    const baseZ = isMobile ? 8.3 : 6.45;
    const targetZ = hovered !== null ? baseZ - 0.6 : baseZ - p * 0.4;
    const targetY = hovered !== null ? 0.52 : 0.72;
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, dt * 3.5);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, dt * 3.5);
    state.camera.lookAt(0, -0.05, 0);
  });

  return (
    <>
      <group ref={groupRef}>
        {/* Central glowing geometric core */}
        <mesh ref={coreRef} position={[0, 0.2, 0]}>
          <octahedronGeometry args={[0.42, 1]} />
          <meshBasicMaterial color={hovered !== null ? '#f5b942' : '#e09d2c'} wireframe transparent opacity={0.62} />
        </mesh>

        {cards.map((proj, i) => (
          <CurvedCard
            key={`${proj.slug}-${i}`}
            project={proj}
            index={i}
            total={cards.length}
            scrollProgress={scrollProgress}
            hoveredIndex={hovered}
            dragSpin={dragSpin}
            onHover={handleHover}
            onSelect={onSelect}
          />
        ))}
      </group>

      {/* Studio cinema atmosphere bokeh motes */}
      <Sparkles count={50} scale={[9, 4.5, 9]} size={2.4} speed={0.25} opacity={0.5} color="#f5b942" />
      <Sparkles count={32} scale={[10, 4.5, 10]} size={2.0} speed={0.2} opacity={0.4} color="#38bdf8" />

      {/* Glowing Cinematic Floor Rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.66, 0]}>
        <ringGeometry args={[2.55, 2.58, 128]} />
        <meshBasicMaterial color="#f5b942" transparent opacity={0.34} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.66, 0]}>
        <ringGeometry args={[3.95, 3.97, 128]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.22} />
      </mesh>

      {/* Dark Reflective Obsidian Studio Mirror Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.68, 0]}>
        <planeGeometry args={[28, 28]} />
        <MeshReflectorMaterial
          blur={[320, 120]}
          resolution={512}
          mixBlur={0.92}
          mixStrength={2.0}
          roughness={0.82}
          depthScale={0.9}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#070910"
          metalness={0.6}
        />
      </mesh>
    </>
  );
}

export default function ProjectBurst({
  projects,
  active,
  isMobile = false,
  scrollProgress,
  onSelect,
  onHoverProject,
}: {
  projects: ProjectWithImages[];
  active: boolean;
  isMobile?: boolean;
  scrollProgress: MotionValue<number>;
  onSelect: (slug: string) => void;
  onHoverProject: (project: ProjectWithImages | null) => void;
}) {
  const dragSpin = useRef({ angle: 0, velocity: 0 });
  const dragging = useRef(false);
  const lastX = useRef(0);

  return (
    <div
      className="burst-canvas"
      data-cursor-label="DRAG"
      onPointerDown={(e) => {
        dragging.current = true;
        lastX.current = e.clientX;
      }}
      onPointerMove={(e) => {
        if (!dragging.current) return;
        const dx = e.clientX - lastX.current;
        lastX.current = e.clientX;
        dragSpin.current.velocity = dx * 0.16;
      }}
      onPointerUp={() => {
        dragging.current = false;
      }}
      onPointerLeave={() => {
        dragging.current = false;
      }}
      style={{ touchAction: 'pan-y' }}
    >
      <WebGLBoundary>
        <Canvas
          dpr={[1, 1.5]}
          frameloop={active ? 'always' : 'demand'}
          camera={{ position: [0, 0.72, isMobile ? 8.3 : 6.45], fov: 44 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <fog attach="fog" args={['#05060a', 9, 24]} />
          <ambientLight intensity={0.85} />
          <pointLight position={[5, 6, 5]} intensity={1.3} color="#f5b942" />
          <pointLight position={[-5, 3, -4]} intensity={1.0} color="#38bdf8" />
          <BurstRig
            projects={projects}
            isMobile={isMobile}
            scrollProgress={scrollProgress}
            dragSpin={dragSpin}
            onSelect={onSelect}
            onHoverProject={onHoverProject}
          />
        </Canvas>
      </WebGLBoundary>
    </div>
  );
}
