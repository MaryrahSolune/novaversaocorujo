
"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

function Planet({ distance, size, color, speed }: any) {
  const ref = useRef<THREE.Mesh>(null!);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * speed;
    ref.current.position.x = Math.cos(t) * distance;
    ref.current.position.z = Math.sin(t) * distance;
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[size, 32, 32]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

export default function Astrology3D() {
  return (
    <div className="w-full h-[600px] rounded-2xl shadow-lg overflow-hidden">
      <Canvas camera={{ position: [0, 5, 10] }}>
        {/* Luz */}
        <ambientLight intensity={0.3} />
        <pointLight position={[0, 0, 0]} intensity={1.5} />

        {/* Sol */}
        <mesh>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial emissive={"yellow"} emissiveIntensity={1} />
        </mesh>

        {/* Planetas (exemplo) */}
        <Planet distance={3} size={0.3} color="green" speed={0.5} />
        <Planet distance={5} size={0.4} color="blue" speed={0.3} />
        <Planet distance={7} size={0.5} color="red" speed={0.2} />

        {/* Controles de câmera */}
        <OrbitControls />
      </Canvas>
    </div>
  );
}
