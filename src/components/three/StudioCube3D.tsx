import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '../../lib/hooks';
import WebGLBoundary from './WebGLBoundary';

/** Solid Physical PBR Double-Cube Architectural Relic (zero gradients, crisp studio lighting) */
function ArchitecturalCube({ dragVel }: { dragVel: React.MutableRefObject<{ x: number; y: number }> }) {
  const outerRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const frameRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    dragVel.current.x *= Math.pow(0.08, dt);
    dragVel.current.y *= Math.pow(0.08, dt);

    if (outerRef.current) {
      outerRef.current.rotation.y += dt * (hovered ? 0.55 : 0.3) + dragVel.current.x * dt;
      outerRef.current.rotation.x += dt * 0.16 + dragVel.current.y * dt;
    }
    if (innerRef.current) {
      innerRef.current.rotation.y -= dt * 0.7;
      innerRef.current.rotation.z += dt * 0.45;
      const targetS = hovered ? 1.12 : 1;
      innerRef.current.scale.setScalar(THREE.MathUtils.lerp(innerRef.current.scale.x, targetS, dt * 6));
    }
    if (frameRef.current) {
      const targetS = hovered ? 1.07 : 1;
      frameRef.current.scale.setScalar(THREE.MathUtils.lerp(frameRef.current.scale.x, targetS, dt * 6));
    }
  });

  return (
    <Float speed={2.2} rotationIntensity={0.25} floatIntensity={0.55}>
      <group
        ref={outerRef}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        {/* Outer wireframe architectural cage */}
        <mesh ref={frameRef}>
          <boxGeometry args={[2.15, 2.15, 2.15]} />
          <meshStandardMaterial color="#f5b942" wireframe metalness={0.8} roughness={0.2} />
        </mesh>

        {/* Mid matte obsidian beveled core */}
        <mesh>
          <boxGeometry args={[1.45, 1.45, 1.45]} />
          <meshStandardMaterial color="#101218" metalness={0.85} roughness={0.22} />
        </mesh>

        {/* Inner rotating solid molten-gold octahedron */}
        <mesh ref={innerRef}>
          <octahedronGeometry args={[1.18, 0]} />
          <meshStandardMaterial color="#f5b942" metalness={0.92} roughness={0.18} />
        </mesh>

        {/* Crisp cyan orbital gimbal ring */}
        <mesh rotation={[Math.PI / 2.4, 0.3, 0]}>
          <torusGeometry args={[1.95, 0.025, 12, 96]} />
          <meshStandardMaterial color="#38bdf8" metalness={0.7} roughness={0.25} />
        </mesh>
      </group>
    </Float>
  );
}

export default function StudioCube3D({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const dragVel = useRef({ x: 0, y: 0 });
  const dragging = useRef(false);
  const last = useRef({ x: 0, y: 0 });

  if (reduced) {
    return (
      <div className="cube-stage cube-fallback">
        <span className="mono signal">WC. STUDIO 3D</span>
      </div>
    );
  }

  return (
    <div
      className="cube-stage"
      data-cursor-label="SPIN"
      onPointerDown={(e) => {
        dragging.current = true;
        last.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerMove={(e) => {
        if (!dragging.current) return;
        const dx = e.clientX - last.current.x;
        const dy = e.clientY - last.current.y;
        last.current = { x: e.clientX, y: e.clientY };
        dragVel.current.x = dx * 0.25;
        dragVel.current.y = dy * 0.25;
      }}
      onPointerUp={() => {
        dragging.current = false;
      }}
      onPointerLeave={() => {
        dragging.current = false;
      }}
      style={{ touchAction: 'pan-y' }}
    >
      <div className="cube-hud mono">
        <span className="signal">INTERACTIVE 3D</span>
        <span className="muted">DRAG TO ROTATE</span>
      </div>
      <WebGLBoundary>
        <Canvas
          dpr={[1, 1.5]}
          frameloop={active ? 'always' : 'demand'}
          camera={{ position: [0, 0, 5.2], fov: 42 }}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={0.45} />
          <directionalLight position={[5, 6, 5]} intensity={2.2} color="#fff3d6" />
          <pointLight position={[-5, -3, 4]} intensity={2.0} color="#38bdf8" />
          <pointLight position={[4, -4, -3]} intensity={1.8} color="#f5b942" />
          <ArchitecturalCube dragVel={dragVel} />
        </Canvas>
      </WebGLBoundary>
    </div>
  );
}
