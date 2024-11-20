import React, { useRef, useEffect, useState } from 'react';
import { Canvas, useLoader, extend, useFrame, useThree } from '@react-three/fiber';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';
import { TextureLoader } from 'three/src/loaders/TextureLoader';
import { OrbitControls as ThreeOrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import VideocamIcon from '@mui/icons-material/Videocam';
import Popover from '@mui/material/Popover';
import Button from '@mui/material/Button';
import Credits from './Credit';
import { useNavigate } from 'react-router-dom';


extend({ OrbitControls: ThreeOrbitControls });

function getCookieValue(name) {
  const matches = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return matches ? decodeURIComponent(matches[1]) : undefined;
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
    camera.lookAt(0, 0, 0);
  }, [camera]);

  useFrame(() => {
    controlsRef.current.update();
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

function ModelViewer({ minZoom, maxZoom }) {
  const navigate = useNavigate();
  const [openPopOverCamera, setPopOverCamera] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [camera, setCamera] = useState(null);

  const carSelected = getCookieValue('carSelected');

  useEffect(() => {
    if (!carSelected) {
      navigate(`/`);
    }
  }, [carSelected]);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
    setPopOverCamera(!openPopOverCamera);
  };

  const handleClose = () => {
    setPopOverCamera(false);
    setAnchorEl(null);
  };

  const randomCameraPosition = () => {
    function getRandomIntInRange(min, max) {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    const a = getRandomIntInRange(-500, 500);
    const b = getRandomIntInRange(0, 500);
    const c = getRandomIntInRange(-500, 500);

    updateCameraPosition([a, b, c]);
  };

  const updateCameraPosition = (position) => {
    if (camera) {
      console.log("Current Camera Position: ", camera.position.toArray());
      console.log("New Camera Position: ", position);

      camera.position.set(...position);
      camera.updateProjectionMatrix();
    }
  };
  
  return (
    <div className="h-screen w-screen">
      <div className="absolute z-40 right-6 top-1/2 transform -translate-y-1/2">
        <Button
          aria-describedby="popover-description"
          variant="contained"
          onClick={handleClick}
          startIcon={<VideocamIcon />}
          className="-rotate-90"
        >
          cameras
        </Button>
        <Popover
          id="popover-description"
          open={openPopOverCamera}
          anchorEl={anchorEl}
          onClose={handleClose}
          anchorOrigin={{
            vertical: 'center',
            horizontal: 'center',
          }}
          transformOrigin={{
            vertical: 'center',
            horizontal: 'right',
          }}
        >
          <div className="p-8">
            <div className="grid grid-cols-2 gap-4">
              <div className="w-full">
                <Button variant="contained" size="large" fullWidth onClick={() => updateCameraPosition([0, 250, 350])}>
                  Front
                </Button>
              </div>
              <div className="w-full">
                <Button variant="contained" size="large" fullWidth onClick={() => updateCameraPosition([0, 200, -300])}>
                  Back
                </Button>
              </div>
              <div className="w-full">
                <Button variant="contained" size="large" fullWidth onClick={() => updateCameraPosition([-300, 100, 0])}>
                  Left
                </Button>
              </div>
              <div className="w-full">
                <Button variant="contained" size="large" fullWidth onClick={() => updateCameraPosition([300, 100, 0])}>
                  Right
                </Button>
              </div>
              <div className="w-full">
                <Button variant="contained" size="large" fullWidth onClick={() => updateCameraPosition([1, 350, 0])}>
                  Top
                </Button>
              </div>
              <div className="w-full">
                <Button variant="contained" size="large" fullWidth onClick={() => randomCameraPosition()}>
                  Random
                </Button>
              </div>
            </div>
          </div>
        </Popover>
      </div>

      <Canvas>
        <ambientLight intensity={0.9} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} />
        <MovingShapes />
        <CameraControls minDistance={minZoom} maxDistance={maxZoom} onCameraChange={setCamera} />
        {/* Passe le cookie `carSelected` en prop à Model */}
        {carSelected && <Model carSelected={carSelected} />}
      </Canvas>
      <Credits />
    </div>
  );
};

export default ModelViewer;
