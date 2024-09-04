import React from 'react';
import { Canvas, useLoader, useFrame } from '@react-three/fiber';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';
import { TextureLoader } from 'three/src/loaders/TextureLoader';
import { OrbitControls } from '@react-three/drei';

function Model() {
  // Load the OBJ model and texture
  const obj = useLoader(OBJLoader, '/model.obj');
  const texture = useLoader(TextureLoader, '/decals.png');

  React.useEffect(() => {
    obj.traverse((child) => {
      if (child.isMesh) child.material.map = texture;
    });
  }, [obj, texture]);

  return <primitive object={obj} />;
}

const ModelViewer = () => {
  return (
    <Canvas>
      <ambientLight intensity={0.5} />
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} />
      <OrbitControls />
      <Model />
    </Canvas>
  );
};

export default ModelViewer;
