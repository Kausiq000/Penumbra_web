"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { Environment, Stars, Sparkles, Float } from "@react-three/drei";
import { Suspense, useEffect, useRef } from "react";
import gsap from "gsap";
import * as THREE from "three";

function ObjectWarp({ children }: { children: React.ReactNode }) {
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    const handleInvestigate = () => {
      if (groupRef.current) {
        gsap.to(groupRef.current.scale, {
          x: 40, y: 40, z: 40,
          duration: 1.5,
          ease: "power3.in"
        });
      }
    };

    window.addEventListener("investigate", handleInvestigate);
    return () => window.removeEventListener("investigate", handleInvestigate);
  }, []);

  return <group ref={groupRef}>{children}</group>;
}

export default function Scene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 10], fov: 45 }}
      className="fixed inset-0 -z-10 w-full h-full pointer-events-none"
    >

      {/* Pure Black Background Array */}
      <color attach="background" args={["#000000"]} />

      <Suspense fallback={null}>
        <Environment preset="city" />

        {/* The Stagnant Space Background - Pure White Stars */}
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade={true} speed={1} />

        {/* Subtle Electric Blue Rim Light Behind Object */}
        <spotLight
          position={[0, 0, -8]}
          angle={0.8}
          penumbra={1}
          intensity={80}
          color="#3b82f6"
          distance={30}
        />

        {/* Existing Milky Way Sparkles */}
        <Sparkles
          count={400}
          scale={20}
          size={3}
          speed={0.4}
          opacity={0.3}
          color="#8b5cf6"
        />
        <Sparkles
          count={200}
          scale={15}
          size={5}
          speed={0.2}
          opacity={0.3}
          color="#3b82f6"
        />

        <ObjectWarp>
          <Float speed={2} rotationIntensity={1.5} floatIntensity={2}>
            {/* Glassmorphic Placeholder */}
            <mesh>
              <icosahedronGeometry args={[1.5, 0]} />
              <meshPhysicalMaterial
                color="#ffffff"
                transmission={1}
                opacity={1}
                metalness={0}
                roughness={0}
                ior={1.5}
                thickness={2}
                specularIntensity={1}
                specularColor="#ffffff"
                clearcoat={1}
                clearcoatRoughness={0.1}
              />
            </mesh>

            {/* Inner abstract core to ground the refraction */}
            <mesh>
              <octahedronGeometry args={[1, 0]} />
              <meshStandardMaterial color="#000000" wireframe />
            </mesh>
          </Float>
        </ObjectWarp>
      </Suspense>
    </Canvas>
  );
}
