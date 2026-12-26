import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '../../lib/hooks';
import WebGLBoundary from './WebGLBoundary';

export type SpecimenMaterial = 'obsidian' | 'champagne' | 'wireframe';

function SpecimenRig({
  finish,
  foldAngle,
  lightAzimuth,
}: {
  finish: SpecimenMaterial;
  foldAngle: number;
  lightAzimuth: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const wingLeftRef = useRef<THREE.Group>(null);
  const wingRightRef = useRef<THREE.Group>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);

  const { wingGeo, edgeGeo, coreGeo } = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.95);
    shape.lineTo(1.05, -0.55);
    shape.lineTo(1.25, 0.45);
    shape.lineTo(0, 1.05);
    shape.closePath();

    const wing = new THREE.ExtrudeGeometry(shape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.024,
      bevelSegments: 2,
    });
    wing.translate(0, 0, -0.04);
    wing.computeVertexNormals();

    return {
      wingGeo: wing,
      edgeGeo: new THREE.EdgesGeometry(wing, 20),
      coreGeo: new THREE.OctahedronGeometry(0.42, 0),
    };
  }, []);

  useEffect(() => {
    return () => {
      wingGeo.dispose();
      edgeGeo.dispose();
      coreGeo.dispose();
    };
  }, [wingGeo, edgeGeo, coreGeo]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const rad = (foldAngle * Math.PI) / 180;
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.28;
    }
    if (wingLeftRef.current) {
      wingLeftRef.current.rotation.y = THREE.MathUtils.lerp(wingLeftRef.current.rotation.y, Math.PI - rad, dt * 8);
    }
    if (wingRightRef.current) {
      wingRightRef.current.rotation.y = THREE.MathUtils.lerp(wingRightRef.current.rotation.y, rad, dt * 8);
    }
    if (keyLightRef.current) {
      const a = (lightAzimuth * Math.PI) / 180;
      keyLightRef.current.position.set(Math.cos(a) * 5, 3.8, Math.sin(a) * 5);
    }
  });

  const isWire = finish === 'wireframe';

  return (
    <>
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={4.5} color="#fae0a8" position={[4, 4.5, 4]} scale={[6, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={3.0} color="#f4efe6" position={[-4.5, 2, 4]} scale={[5, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.4} color="#e6c074" position={[0, 5, -1]} scale={[7, 2.5, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={2.0} color="#d6b26e" position={[0, -4, 2]} scale={[6, 6, 1]} target={[0, 0, 0]} />
      </Environment>

      <ambientLight intensity={0.55} color="#f4efe6" />
      <directionalLight ref={keyLightRef} position={[4, 3.8, 4]} intensity={3.4} color="#fae0a8" />
      <directionalLight position={[-4, -1.5, 3.5]} intensity={1.5} color="#f4efe6" />
      <pointLight position={[0, 0.3, 1.4]} intensity={2.6} distance={5} color="#f5cf7f" />

      <group ref={groupRef} rotation={[0.18, 0.4, 0]}>
        <mesh geometry={coreGeo}>
          <meshStandardMaterial color="#e6c37a" metalness={0.78} roughness={0.22} envMapIntensity={1.6} wireframe={isWire} />
        </mesh>

        <group ref={wingRightRef} position={[0.06, 0, 0]}>
          <mesh geometry={wingGeo}>
            {finish === 'champagne' ? (
              <meshPhysicalMaterial
                color="#e5c37a"
                metalness={0.78}
                roughness={0.22}
                clearcoat={0.75}
                envMapIntensity={1.85}
              />
            ) : (
              <meshPhysicalMaterial
                color="#181920"
                metalness={0.82}
                roughness={0.2}
                clearcoat={1.0}
                clearcoatRoughness={0.12}
                envMapIntensity={1.85}
                wireframe={isWire}
              />
            )}
          </mesh>
          <lineSegments geometry={edgeGeo}>
            <lineBasicMaterial color="#ebd095" transparent opacity={isWire ? 0.92 : 0.65} />
          </lineSegments>
        </group>

        <group ref={wingLeftRef} position={[-0.06, 0, 0]}>
          <mesh geometry={wingGeo}>
            {finish === 'champagne' ? (
              <meshPhysicalMaterial
                color="#e5c37a"
                metalness={0.78}
                roughness={0.22}
                clearcoat={0.75}
                envMapIntensity={1.85}
              />
            ) : (
              <meshPhysicalMaterial
                color="#181920"
                metalness={0.82}
                roughness={0.2}
                clearcoat={1.0}
                clearcoatRoughness={0.12}
                envMapIntensity={1.85}
                wireframe={isWire}
              />
            )}
          </mesh>
          <lineSegments geometry={edgeGeo}>
            <lineBasicMaterial color="#ebd095" transparent opacity={isWire ? 0.92 : 0.65} />
          </lineSegments>
        </group>
      </group>
    </>
  );
}

export default function MaterialBenchCanvas({
  active,
  finish,
  foldAngle,
  lightAzimuth,
}: {
  active: boolean;
  finish: SpecimenMaterial;
  foldAngle: number;
  lightAzimuth: number;
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return (
      <div className="bench-fallback">
        <span className="mono">3D SPECIMEN · {finish.toUpperCase()} · {foldAngle}°</span>
      </div>
    );
  }

  return (
    <WebGLBoundary fallback={<div className="bench-fallback"><span className="mono">WebGL Preview</span></div>}>
      <Canvas
        dpr={[1, 1.25]}
        frameloop={active ? 'always' : 'demand'}
        camera={{ position: [0, 0.2, 4.1], fov: 40 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.26,
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <SpecimenRig finish={finish} foldAngle={foldAngle} lightAzimuth={lightAzimuth} />
      </Canvas>
    </WebGLBoundary>
  );
}
