import { Plane } from "@react-three/drei";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { TextureLoader } from "three";

export function Ground() {
    const [aoMap, colorMap, disMap, normGlMap, roughnessMap] = useLoader(TextureLoader, [
        "/floor/Concrete033_1K-JPG_AmbientOcclusion.webp",
        "/floor/Concrete033_1K-JPG_Color.webp",
        "/floor/Concrete033_1K-JPG_Displacement.webp",
        "/floor/Concrete033_1K-JPG_NormalGL.webp",
        "/floor/Concrete033_1K-JPG_Roughness.webp",
    ]);
    
    console.log({ aoMap, colorMap, disMap, normGlMap, roughnessMap });
      

    const scale = 6;
    const planeWidth = 5000;
    const planeHeight = 5000;

    [aoMap, colorMap, disMap, normGlMap, roughnessMap].forEach((tex) => {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(scale, scale);
    });

    const material = new THREE.MeshStandardMaterial({
        map: colorMap || null,
        aoMap: aoMap || null,
        aoMapIntensity: 1,
        displacementMap: disMap || null,
        displacementScale: 1,
        normalMap: normGlMap || null,
        normalMapType: THREE.TangentSpaceNormalMap,
        roughnessMap: roughnessMap || null,
        roughness: 1,
    });
      

    return (
    <Plane
        args={[planeWidth, planeHeight, 256, 256]}
        material={material}
        receiveShadow
        rotation-x={-Math.PI / 2}
        position-y={-2.83}
    />
    );
}