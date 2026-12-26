import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  useGLTF,
  Center,
  Environment,
  ContactShadows,
  OrbitControls,
} from "@react-three/drei";

function OfficeDiorama() {
  const { scene } = useGLTF("/models/contact/contact-office.glb");
  const group = useRef(null);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    // Gentle autonomous sway + subtle floating bob like the hero model
    group.current.rotation.y = -Math.PI / 5 + Math.sin(t * 0.35) * 0.14;
    group.current.position.y = Math.sin(t * 0.8) * 0.06;
  });

  return (
    <group ref={group}>
      <Center>
        <primitive object={scene} scale={0.85} />
      </Center>
    </group>
  );
}

useGLTF.preload("/models/contact/contact-office.glb");

export default function ContactCanvas() {
  return (
    <div className="relative h-[340px] w-full sm:h-[420px] lg:h-[500px]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [4.2, 3.1, 4.8], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[5, 8, 5]} intensity={1.1} castShadow />
        <Suspense fallback={null}>
          <OfficeDiorama />
          <Environment preset="city" />
          <ContactShadows
            position={[0, -1.25, 0]}
            opacity={0.22}
            scale={8}
            blur={2.4}
            far={4}
          />
        </Suspense>
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 5}
          maxPolarAngle={Math.PI / 2.1}
        />
      </Canvas>
    </div>
  );
}
