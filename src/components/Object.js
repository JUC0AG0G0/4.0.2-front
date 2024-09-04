import React, { useRef, useEffect } from 'react';
import { Canvas, useLoader, extend, useThree } from '@react-three/fiber'; // Ajout de useThree
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';
import { TextureLoader } from 'three/src/loaders/TextureLoader';
import { OrbitControls as ThreeOrbitControls } from 'three/examples/jsm/controls/OrbitControls';

extend({ OrbitControls: ThreeOrbitControls });

function Model() {
  // Charger le modèle OBJ et la texture
  const obj = useLoader(OBJLoader, '/model.obj');
  const texture = useLoader(TextureLoader, '/decals.png');

  useEffect(() => {
    obj.traverse((child) => {
      if (child.isMesh) child.material.map = texture;
    });
  }, [obj, texture]);

  return <primitive object={obj} />;
}

function OrbitControls() {
  const controlsRef = useRef();
  const { camera, gl } = useThree(); // Utilisation de useThree pour accéder à la caméra et au rendu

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
    />
  );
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
