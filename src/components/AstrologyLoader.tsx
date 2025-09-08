
'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import { useRef, useMemo } from 'react';
import * as THREE from 'three';

function Planet({
  distance,
  size,
  color,
  speed,
  angleOffset,
}: {
  distance: number;
  size: number;
  color: string;
  speed: number;
  angleOffset: number;
}) {
  const ref = useRef<THREE.Mesh>(null!);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * speed + angleOffset;
    ref.current.position.x = Math.cos(t) * distance;
    ref.current.position.z = Math.sin(t) * distance;
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[size, 32, 32]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
    </mesh>
  );
}

function Orbit({ radius }: { radius: number }) {
    const points = useMemo(() => {
      const p = [];
      const segments = 128;
      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        p.push(new THREE.Vector3(Math.cos(theta) * radius, 0, Math.sin(theta) * radius));
      }
      return p;
    }, [radius]);
  
    return (
      <line>
        <bufferGeometry attach="geometry">
          <bufferAttribute
            attach="attributes-position"
            count={points.length}
            array={new Float32Array(points.flatMap(p => p.toArray()))}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial attach="material" color="#ffffff" transparent opacity={0.2} />
      </line>
    );
  }


export function AstrologyLoader() {
  return (
    <div className="relative w-full h-[600px] rounded-2xl shadow-lg overflow-hidden bg-[hsl(273,45%,15%)]">
      <Canvas camera={{ position: [0, 10, 20], fov: 50 }}>
        {/* Luz */}
        <ambientLight intensity={0.2} />
        <pointLight position={[0, 0, 0]} intensity={2.5} color="#ffd700" />

        {/* Sol */}
        <mesh>
          <sphereGeometry args={[1.5, 32, 32]} />
          <meshStandardMaterial color={"#ffd700"} emissive={"#ffd700"} emissiveIntensity={1} />
        </mesh>

        {/* Planetas e Órbitas */}
        <Planet distance={4} size={0.3} color="#e6e6e6" speed={0.5} angleOffset={1} />
        <Orbit radius={4} />

        <Planet distance={7} size={0.4} color="#f0b475" speed={0.3} angleOffset={3} />
        <Orbit radius={7} />

        <Planet distance={10} size={0.5} color="#87ceeb" speed={0.2} angleOffset={5} />
        <Orbit radius={10} />

        <Planet distance={14} size={0.35} color="#ff6347" speed={0.15} angleOffset={2} />
        <Orbit radius={14} />

        {/* Controles de câmera */}
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5}/>
      </Canvas>
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-center pointer-events-none">
        <p className="text-xl font-serif text-yellow-300/80 animate-subtle-pulse tracking-widest">
            Alinhando as estrelas para você...
        </p>
      </div>
    </div>
  );
}
