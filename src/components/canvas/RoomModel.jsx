import React from "react";
import { useGLTF } from "@react-three/drei";

export function RoomModel(props) {
  const { nodes, materials } = useGLTF("/models/scene-transformed.glb");

  return (
    <group {...props} dispose={null}>
      <mesh
        castShadow
        receiveShadow
        geometry={nodes.Object_4.geometry}
        material={materials.PaletteMaterial001}
        position={[0, 0, 59.249]}
        rotation={[Math.PI / 2, 0, 0]}
      />

      <mesh
        castShadow
        receiveShadow
        geometry={nodes.Object_15.geometry}
        material={materials.Part34Mtl}
        position={[0, 0, 59.249]}
        rotation={[Math.PI / 2, 0, 0]}
      />

      <mesh
        castShadow
        receiveShadow
        geometry={nodes.Object_16.geometry}
        material={materials.Part43Mtl}
        position={[0, 0, 59.249]}
        rotation={[Math.PI / 2, 0, 0]}
      />
    </group>
  );
}

useGLTF.preload("/models/scene-transformed.glb");
