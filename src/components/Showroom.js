import React, { useRef, useEffect, useState } from "react";
import {
  Canvas,
  useLoader,
  extend,
  useFrame,
  useThree,
} from "@react-three/fiber";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader";
import { TextureLoader } from "three/src/loaders/TextureLoader";
import { OrbitControls as ThreeOrbitControls } from "three/examples/jsm/controls/OrbitControls";
import { useNavigate } from "react-router-dom";
import { Ground } from "./floor/Ground";
import * as THREE from "three";
import BackButton from "./BackButton";
import Loading from "./loading/Loading";

extend({ OrbitControls: ThreeOrbitControls });

const lireCookie = (nom) => {
  return (
    document.cookie
      .split("; ")
      .find((row) => row.startsWith(nom + "="))
      ?.split("=")[1] || "false"
  );
};

function getCarAndTexture() {
  const getCookie = (name) => {
    const cookies = document.cookie.split("; ");
    for (const cookie of cookies) {
      const [key, value] = cookie.split("=");
      if (key === name) return decodeURIComponent(value);
    }
    return null;
  };

  const carTextureSelected = getCookie("carTextureSelected");
  if (!carTextureSelected) {
    window.location.href = "/";
    return;
  }

  const parts = carTextureSelected.split(",");
  if (parts.length >= 3) {
    return parts[2];
  } else {
    console.error("Format du cookie carTextureSelected invalide.");
    window.location.href = "/";
  }
}

function Model({ carSelected, isEditMode, setIsLoading}) {
  const objPath = `/model/3D/${carSelected}.obj`;
  const defaultTexturePath = `/model/Texture/${carSelected}.png`;

  const obj = useLoader(OBJLoader, objPath, () => setIsLoading(false));
  const defaultTexture = useLoader(TextureLoader, defaultTexturePath);
  const [customTexture, setCustomTexture] = useState(null);

  useEffect(() => {
    if (obj) {
      setIsLoading(false);
    }
  }, [obj]);

  const fetchTextureFromStorage = () => {
    const localTexture = localStorage.getItem("editedtexture");
    if (localTexture) {
      const image = new Image();
      image.src = localTexture;
      image.crossOrigin = "Anonymous";

      image.onload = () => {
        const texture = new THREE.Texture(image);
        texture.needsUpdate = true;
        setCustomTexture(texture);
      };
    }
  };

  const fetchTextureFromBackend = () => {
    const getTextureIdFromCookie = () => {
      const cookie = document.cookie
        .split("; ")
        .find((row) => row.startsWith("carTextureSelected="));
      if (!cookie) return null;
      const parts = decodeURIComponent(cookie.split("=")[1]).split(",");
      return parts.length >= 5 ? parts[3] : null;
    };

    const textureId = getTextureIdFromCookie();
    if (textureId) {
      fetch(`${process.env.REACT_APP_API_URL}/textures/${textureId}/png`)
        .then((response) => response.text())
        .then((base64String) => {
          const image = new Image();
          image.src = `data:image/png;base64,${base64String}`;
          image.crossOrigin = "Anonymous";

          image.onload = () => {
            const texture = new THREE.Texture(image);
            texture.needsUpdate = true;
            setCustomTexture(texture);
          };
        })
        .catch((error) =>
          console.error("Erreur lors de la récupération de la texture :", error)
        );
    }
  };

  useEffect(() => {
    if (isEditMode) {
      fetchTextureFromStorage();
    } else {
      fetchTextureFromBackend();
    }
  }, [isEditMode, carSelected]);

  useEffect(() => {
    if (!isEditMode) return;

    const handleStorageChange = (e) => {
      if (e.key === "editedtexture") {
        fetchTextureFromStorage();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [isEditMode]);

  useEffect(() => {
    const textureToApply = customTexture || defaultTexture;

    obj.traverse((child) => {
      if (child.isMesh) {
        child.material = new THREE.MeshStandardMaterial({
          map: textureToApply,
        });
        child.material.needsUpdate = true;
      }
    });
  }, [obj, defaultTexture, customTexture]);

  return <primitive object={obj} />;
}


function CameraControls({
  minDistance = 300,
  maxDistance = 600,
  onCameraChange,
}) {
  const controlsRef = useRef();
  const { camera, gl } = useThree();

  useEffect(() => {
    camera.position.set(200, 200, 300);
    camera.far = 3300;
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
      <directionalLight
        position={[0, 10, 0]}
        intensity={1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.1}
        shadow-camera-far={1000}
        shadow-camera-left={-500}
        shadow-camera-right={500}
        shadow-camera-top={500}
        shadow-camera-bottom={-500}
      />
      <ambientLight intensity={0} />
      <spotLight
        position={[100, 100, 100]}
        angle={0.15}
        penumbra={0.5}
        intensity={8}
        castShadow
      />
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
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!carSelected) {
      navigate(`/`);
    }
  }, [carSelected]);

  const [isEditMode, setIsEditMode] = useState(false);

  useEffect(() => {
    if (!carSelected) {
      navigate(`/`);
    }
  }, [carSelected, navigate]);

  useEffect(() => {
    if (lireCookie("onEditPage") === "true") {
      setIsEditMode(true);
      return;
    }
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => setIsLoading(false), 5000);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <div className="h-screen w-screen">
      {!isEditMode && <BackButton />}
      {isLoading &&
      <div className="absolute z-20 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <Loading />
      </div>
      }
      <Canvas style={{ background: "black" }}>
        <Lighting />
        <BlackSphere />
        <ambientLight intensity={0.9} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} />
        <MovingShapes />
        <CameraControls minDistance={minZoom} maxDistance={maxZoom} />
        <Ground />
        {carSelected && (
          <Model carSelected={carSelected} isEditMode={isEditMode} setIsLoading={setIsLoading}/>
        )}
      </Canvas>
    </div>
  );
}

export default Showroom;
