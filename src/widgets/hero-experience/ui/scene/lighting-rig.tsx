import { Environment, Lightformer } from "@react-three/drei";

export function LightingRig() {
  return (
    <>
      <Environment resolution={512}>
        <Lightformer
          color="#b9c7d2"
          form="rect"
          intensity={2.9}
          position={[-13, 8, 10]}
          rotation={[0.1, -0.82, 0]}
          scale={[16, 4, 1]}
        />
        <Lightformer
          color="#3c5a7c"
          form="rect"
          intensity={1.65}
          position={[12, 8, -11]}
          rotation={[0, 2.35, 0]}
          scale={[12, 8, 1]}
        />
        <Lightformer
          color="#b87943"
          form="ring"
          intensity={1.05}
          position={[-4, 3, -10]}
          rotation={[0, 0.1, 0]}
          scale={5}
        />
      </Environment>
      <ambientLight color="#65798c" intensity={0.16} />
      <hemisphereLight
        color="#6780a2"
        groundColor="#120d09"
        intensity={0.58}
      />
      <directionalLight
        castShadow
        color="#c2ced7"
        intensity={1.22}
        position={[-14, 11, 10]}
        shadow-bias={-0.00015}
        shadow-normalBias={0.025}
        shadow-camera-bottom={-11}
        shadow-camera-far={45}
        shadow-camera-left={-15}
        shadow-camera-near={1}
        shadow-camera-right={15}
        shadow-camera-top={11}
        shadow-mapSize={[4096, 4096]}
      />
      <directionalLight
        color="#466184"
        intensity={0.58}
        position={[14, 9, -12]}
      />
      <directionalLight
        color="#87a8c9"
        intensity={0.76}
        position={[8, 7, 18]}
      />
      <pointLight
        color="#db8b4f"
        decay={2}
        distance={16}
        intensity={22}
        position={[3.4, 2.7, 2.4]}
      />
      <pointLight
        color="#f0b06d"
        decay={2}
        distance={12}
        intensity={15}
        position={[6.7, 2.3, 0.8]}
      />
    </>
  );
}
