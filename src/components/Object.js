import React, { useRef, useEffect } from 'react';
import { Canvas, useLoader, extend, useThree } from '@react-three/fiber';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';
import { TextureLoader } from 'three/src/loaders/TextureLoader';
import { OrbitControls as ThreeOrbitControls } from 'three/examples/jsm/controls/OrbitControls';

extend({ OrbitControls: ThreeOrbitControls });

function Model() {

  const obj = useLoader(OBJLoader, '/model.obj');
  const texture = useLoader(TextureLoader, '/decals.png');

  useEffect(() => {
    obj.traverse((child) => {
      if (child.isMesh) child.material.map = texture;
    });
  }, [obj, texture]);

  return <primitive object={obj} />;
}

function OrbitControls({ minDistance = 300, maxDistance = 800 }) {
  const controlsRef = useRef();
  const { camera, gl } = useThree();

  useEffect(() => {
    controlsRef.current.update();
  });

  return (
    <orbitControls
      ref={controlsRef}
      args={[camera, gl.domElement]}
      enableDamping
      dampingFactor={0.25}
      rotateSpeed={0.5}
      minDistance={minDistance}
      maxDistance={maxDistance}
    />
  );
}

const ModelViewer = ({ minZoom, maxZoom }) => {
  return (
    <Canvas>
      <ambientLight intensity={0.9} />
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} />
      <OrbitControls minDistance={minZoom} maxDistance={maxZoom} />
      <Model />
    </Canvas>
  );
};

export default ModelViewer;
