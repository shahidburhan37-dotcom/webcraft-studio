import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useReducedMotion } from '../../lib/hooks';
import WebGLBoundary from './WebGLBoundary';

/** Interactive 3D Dotted Studio Globe beaming solid gold & cyan arcs from Lahore, Pakistan */
function GlobeMesh({ dragVel }: { dragVel: React.MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.Mesh>(null);

  const { pointsGeo, arcs, beaconPos } = useMemo(() => {
    const R = 1.68;
    const count = 700;
    const positions = new Float32Array(count * 3);
    const phi = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = phi * i;
      positions[i * 3] = Math.cos(theta) * r * R;
      positions[i * 3 + 1] = y * R;
      positions[i * 3 + 2] = Math.sin(theta) * r * R;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const toVec = (latDeg: number, lonDeg: number, rad = R + 0.02) => {
      const lat = (latDeg * Math.PI) / 180;
      const lon = (lonDeg * Math.PI) / 180;
      return new THREE.Vector3(rad * Math.cos(lat) * Math.cos(lon), rad * Math.sin(lat), rad * Math.cos(lat) * Math.sin(lon));
    };

    const origin = toVec(31.5, 74.3); // Lahore, Pakistan
    const targets = [
      toVec(40.7, -74.0),  // New York
      toVec(51.5, -0.1),   // London
      toVec(25.2, 55.3),   // Dubai
      toVec(35.6, 139.7),  // Tokyo
      toVec(-33.8, 151.2), // Sydney
    ];

    const builtArcs = targets.map((end, idx) => {
      const mid = origin.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(R * (1.36 + idx * 0.03));
      const curve = new THREE.QuadraticBezierCurve3(origin, mid, end);
      return new THREE.TubeGeometry(curve, 20, 0.015, 5, false);
    });

    return { pointsGeo: geo, arcs: builtArcs, beaconPos: origin };
  }, []);

  useEffect(() => {
    return () => {
      pointsGeo.dispose();
      arcs.forEach((a) => a.dispose());
    };
  }, [pointsGeo, arcs]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    dragVel.current *= Math.pow(0.08, dt);
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.28 + dragVel.current * dt;
    }
    if (beaconRef.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 5) * 0.35;
      beaconRef.current.scale.setScalar(s);
    }
  });

  return (
    <group ref={groupRef} rotation={[0.22, -0.8, 0.08]}>
      {/* Solid dark inner sphere */}
      <mesh>
        <sphereGeometry args={[1.64, 24, 24]} />
        <meshStandardMaterial color="#0b0d12" roughness={0.75} metalness={0.25} />
      </mesh>

      {/* Crisp dotted latitude/Fibonacci surface */}
      <points geometry={pointsGeo}>
        <pointsMaterial color="#e5e2d9" size={0.035} sizeAttenuation />
      </points>

      {/* Outer gold equatorial ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.08, 0.008, 8, 96]} />
        <meshBasicMaterial color="#f5b942" transparent opacity={0.45} />
      </mesh>

      {/* Lahore HQ pulsing gold beacon */}
      <mesh ref={beaconRef} position={beaconPos}>
        <sphereGeometry args={[0.075, 16, 16]} />
        <meshBasicMaterial color="#f5b942" />
      </mesh>

      {/* Global client signal arcs */}
      {arcs.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshBasicMaterial color={i % 2 === 0 ? '#f5b942' : '#38bdf8'} />
        </mesh>
      ))}
    </group>
  );
}

export default function ContactGlobe3D({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const dragVel = useRef(0);
  const dragging = useRef(false);
  const lastX = useRef(0);

  if (reduced) return null;

  return (
    <div
      className="globe-box"
      data-cursor-label="SPIN"
      onPointerDown={(e) => {
        dragging.current = true;
        lastX.current = e.clientX;
      }}
      onPointerMove={(e) => {
        if (!dragging.current) return;
        const dx = e.clientX - lastX.current;
        lastX.current = e.clientX;
        dragVel.current = dx * 0.22;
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
        <span className="signal">GLOBAL CLIENTS</span>
        <span className="muted">HQ: LAHORE, PK</span>
      </div>
      <WebGLBoundary>
        <Canvas
          dpr={[1, 1.25]}
          frameloop={active ? 'always' : 'demand'}
          camera={{ position: [0, 0, 4.7], fov: 44 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={0.6} />
          <directionalLight position={[4, 5, 5]} intensity={1.8} color="#fff2d6" />
          <pointLight position={[-4, -3, 3]} intensity={1.4} color="#38bdf8" />
          <GlobeMesh dragVel={dragVel} />
        </Canvas>
      </WebGLBoundary>
    </div>
  );
}
