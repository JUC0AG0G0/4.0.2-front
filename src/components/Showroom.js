import React, { useRef, useEffect, useState } from 'react';
import { Canvas, useLoader, extend, useFrame, useThree } from '@react-three/fiber';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';
import { TextureLoader } from 'three/src/loaders/TextureLoader';
import { OrbitControls as ThreeOrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { useNavigate } from 'react-router-dom';
import { Ground } from './floor/Ground';
import * as THREE from 'three';  // Importation de THREE

extend({ OrbitControls: ThreeOrbitControls });

function getCarAndTexture() {
  return 'porsche_911_gt3r_2023';
}

function Model({ carSelected }) {
  const objPath = `/model/3D/${carSelected}.obj`;
  const texturePath = `/model/Texture/${carSelected}.png`;
  const obj = useLoader(OBJLoader, objPath);
  const texture = useLoader(TextureLoader, texturePath);

  useEffect(() => {
    obj.traverse((child) => {
      if (child.isMesh) child.material.map = texture;
    });
  }, [obj, texture]);

  return <primitive object={obj} />;
}

function CameraControls({ minDistance = 300, maxDistance = 600, onCameraChange }) {
  const controlsRef = useRef();
  const { camera, gl } = useThree();

  useEffect(() => {
    camera.position.set(200, 200, 300);
    camera.far = 3300
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera]);

  useFrame(() => {
    controlsRef.current.update();

    if (camera.position.y < 10) {
      camera.position.y = 10;
    }
  });

  useEffect(() => {
    if (onCameraChange) {
      onCameraChange(camera);
    }
  }, [camera, onCameraChange]);

  return (
    <orbitControls
      ref={controlsRef}
      args={[camera, gl.domElement]}
      enableDamping
      dampingFactor={0.25}
      rotateSpeed={0.25}
      minDistance={minDistance}
      maxDistance={maxDistance}
    />
  );
}

function Lighting() {
    return (
      <>
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 20, 10]} angle={0.15} penumbra={1} intensity={0.8} castShadow target-position={[0, 0, 0]} />
        <spotLight position={[-10, 20, 10]} angle={0.15} penumbra={1} intensity={0.8} castShadow target-position={[0, 0, 0]} />
        <directionalLight position={[5, 10, 5]} intensity={1.5} castShadow />
        <pointLight position={[0, 0, 100]} intensity={0.5} />
      </>
    );
  }

function MovingShapes() {
  const shapeRef = useRef();

  useFrame(() => {
    if (shapeRef.current) {
      shapeRef.current.rotation.x += 0.01;
      shapeRef.current.rotation.y += 0.01;
    }
  });

  return (
    <mesh ref={shapeRef} position={[0, 0, -20]}>
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial color="#ffffff" />
    </mesh>
  );
}

function BlackSphere() {
    const sphereRef = useRef();
    
    return (
      <mesh ref={sphereRef} scale={[2000, 2000, 2000]} position={[0, 0, 0]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial color="black" side={THREE.BackSide} />
      </mesh>
    );
  }

function Showroom({ minZoom, maxZoom }) {
  const navigate = useNavigate();
  const carSelected = getCarAndTexture();

  useEffect(() => {
    if (!carSelected) {
      navigate(`/`);
    }
  }, [carSelected]);

  return (
    <div className="h-screen w-screen">
      <Canvas style={{ background: 'black'}}>
        <Lighting />
        <BlackSphere />
        <ambientLight intensity={0.9} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} />
        <MovingShapes />
        <CameraControls minDistance={minZoom} maxDistance={maxZoom} />
        <Ground />
        {carSelected && <Model carSelected={carSelected} />}
      </Canvas>
    </div>
  );
};

export default Showroom;
