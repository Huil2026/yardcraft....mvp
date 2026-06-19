import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PlayerCharacterProps {
  hatStyle: 'crown' | 'tam' | 'hardhat' | 'straw';
  shirtColor: 'orange' | 'emerald' | 'blue' | 'pink';
  isMoving: boolean;
  isSprinting: boolean;
  velocitySpeed: number;
}

export const PlayerCharacter: React.FC<PlayerCharacterProps> = ({
  hatStyle,
  shirtColor,
  isMoving,
  isSprinting,
  velocitySpeed
}) => {
  const characterRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const armsGroupRef = useRef<THREE.Group>(null);

  // Return hexadecimal hex for shirt choices
  const getShirtColorHex = () => {
    switch (shirtColor) {
      case 'emerald': return '#059669';
      case 'blue': return '#1D4ED8';
      case 'pink': return '#DB2777';
      case 'orange':
      default:
        return '#EA580C';
    }
  };

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    // Core animation speed scaling based on movement
    const animSpeed = isSprinting ? 14 : 9;
    const baseOsc = Math.sin(time * animSpeed);

    if (isMoving && velocitySpeed > 0.01) {
      // 1. Swing legs left/right
      if (leftLegRef.current) {
        leftLegRef.current.rotation.x = baseOsc * 0.55;
      }
      if (rightLegRef.current) {
        rightLegRef.current.rotation.x = -baseOsc * 0.55;
      }
      
      // 2. Arms swing slightly
      if (armsGroupRef.current) {
        armsGroupRef.current.rotation.y = Math.sin(time * 4) * 0.05;
        armsGroupRef.current.position.y = -0.15 + Math.cos(time * animSpeed) * 0.03;
      }

      // 3. Torso bobbing vertical
      if (characterRef.current) {
        characterRef.current.position.y = 0.55 + Math.abs(baseOsc) * 0.07;
      }
    } else {
      // Idle breath wiggle
      if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
      if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
      
      if (characterRef.current) {
        characterRef.current.position.y = 0.55 + Math.sin(time * 2) * 0.02;
      }
      if (armsGroupRef.current) {
        armsGroupRef.current.rotation.y = 0;
        armsGroupRef.current.position.y = -0.15 + Math.sin(time * 2) * 0.01;
      }
    }
  });

  return (
    <group ref={characterRef} position={[0, 0.55, 0]}>
      
      {/* 1. MODEL BODY HEAD (VOXELS) */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[0.42, 0.42, 0.42]} />
        {/* Dark skin tone skin */}
        <meshStandardMaterial color="#6E473B" roughness={0.8} />
      </mesh>

      {/* Sunglasses visor */}
      <mesh position={[0, 0.52, 0.22]}>
        <boxGeometry args={[0.36, 0.11, 0.04]} />
        <meshStandardMaterial color="#111111" roughness={0.1} />
      </mesh>
      {/* Golden rims decoration */}
      <mesh position={[0, 0.52, 0.23]}>
        <boxGeometry args={[0.18, 0.02, 0.04]} />
        <meshBasicMaterial color="#E5AF19" />
      </mesh>

      {/* Beard & Hair black blocks */}
      <mesh position={[0, 0.32, 0.04]}>
        <boxGeometry args={[0.44, 0.16, 0.44]} />
        <meshStandardMaterial color="#111111" />
      </mesh>
      {/* Side hair locks */}
      <mesh position={[0.22, 0.28, -0.06]}>
        <boxGeometry args={[0.04, 0.3, 0.2]} />
        <meshStandardMaterial color="#111111" />
      </mesh>
      <mesh position={[-0.22, 0.28, -0.06]}>
        <boxGeometry args={[0.04, 0.3, 0.2]} />
        <meshStandardMaterial color="#111111" />
      </mesh>

      {/* 2. CUSTOMIZABLE HATS SECTION */}
      {hatStyle === 'crown' && (
        <group position={[0, 0.64, 0]}>
          {/* Gold Base */}
          <mesh position={[0, 0.08, 0]}>
            <boxGeometry args={[0.44, 0.12, 0.44]} />
            <meshStandardMaterial color="#E5AF19" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Crown spikes voxels */}
          {[-0.18, 0, 0.18].map((x, idx) => (
            [-0.18, 0.18].map((z, idz) => (
              <mesh key={`sp-${idx}-${idz}`} position={[x, 0.18, z]}>
                <boxGeometry args={[0.08, 0.12, 0.08]} />
                <meshStandardMaterial color="#E5AF19" metalness={0.9} />
              </mesh>
            ))
          ))}
          {/* Shiny Ruby center */}
          <mesh position={[0, 0.08, 0.23]}>
            <boxGeometry args={[0.08, 0.08, 0.03]} />
            <meshStandardMaterial color="#DC2626" roughness={0.1} />
          </mesh>
        </group>
      )}

      {hatStyle === 'tam' && (
        <group position={[0, 0.65, -0.05]}>
          {/* Floppy Rasta Tam cap in Red-Green-Gold stripes */}
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[0.48, 0.1, 0.48]} />
            <meshStandardMaterial color="#15803D" /> {/* Green base */}
          </mesh>
          <mesh position={[0, 0.13, -0.04]}>
            <boxGeometry args={[0.54, 0.08, 0.54]} />
            <meshStandardMaterial color="#EAB308" /> {/* Gold stripe */}
          </mesh>
          <mesh position={[0, 0.21, -0.08]}>
            <boxGeometry args={[0.58, 0.1, 0.58]} />
            <meshStandardMaterial color="#DC2626" /> {/* Red top floppy */}
          </mesh>
        </group>
      )}

      {hatStyle === 'hardhat' && (
        <group position={[0, 0.64, 0.02]}>
          {/* Builder yellow helmet */}
          <mesh position={[0, 0.08, 0]}>
            <boxGeometry args={[0.46, 0.18, 0.46]} />
            <meshStandardMaterial color="#EAB308" roughness={0.3} />
          </mesh>
          {/* Helmet front visor */}
          <mesh position={[0, 0.04, 0.25]}>
            <boxGeometry args={[0.42, 0.04, 0.14]} />
            <meshStandardMaterial color="#EAB308" roughness={0.3} />
          </mesh>
          {/* Middle ridge ridge */}
          <mesh position={[0, 0.18, 0]}>
            <boxGeometry args={[0.08, 0.06, 0.44]} />
            <meshStandardMaterial color="#FACC15" />
          </mesh>
        </group>
      )}

      {hatStyle === 'straw' && (
        <group position={[0, 0.65, 0]}>
          {/* Wide field round straw hat */}
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.72, 0.04, 0.72]} />
            <meshStandardMaterial color="#C5A059" roughness={1.0} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <boxGeometry args={[0.38, 0.14, 0.38]} />
            <meshStandardMaterial color="#C5A039" />
          </mesh>
          {/* Red lining ribbon */}
          <mesh position={[0, 0.05, 0]}>
            <boxGeometry args={[0.39, 0.04, 0.39]} />
            <meshBasicMaterial color="#991B1B" />
          </mesh>
        </group>
      )}

      {/* 3. T-SHIRT TORSO */}
      <mesh position={[0, 0.04, 0]} castShadow>
        <boxGeometry args={[0.48, 0.44, 0.28]} />
        <meshStandardMaterial color={getShirtColorHex()} roughness={0.6} />
      </mesh>

      {/* Royal Crossed Arms / Moving Arms in front (Voxel block representation) */}
      <group ref={armsGroupRef} position={[0, -0.15, 0]}>
        {/* Sleeves */}
        <mesh position={[0.26, 0.2, 0.04]}>
          <boxGeometry args={[0.1, 0.14, 0.1]} />
          <meshStandardMaterial color={getShirtColorHex()} />
        </mesh>
        <mesh position={[-0.26, 0.2, 0.04]}>
          <boxGeometry args={[0.1, 0.14, 0.1]} />
          <meshStandardMaterial color={getShirtColorHex()} />
        </mesh>
        
        {/* Crossed forearm beam bar */}
        <mesh position={[0, 0.14, 0.16]}>
          <boxGeometry args={[0.54, 0.09, 0.12]} />
          <meshStandardMaterial color="#6E473B" />
        </mesh>
        {/* Golden bracelet strap */}
        <mesh position={[0.16, 0.14, 0.17]}>
          <boxGeometry args={[0.04, 0.1, 0.12]} />
          <meshBasicMaterial color="#E5AF19" />
        </mesh>
      </group>

      {/* 4. LEGS SECTION */}
      {/* Royal Shorts */}
      <mesh position={[0, -0.22, 0]}>
        <boxGeometry args={[0.46, 0.14, 0.26]} />
        <meshStandardMaterial color="#FAFAF9" /> {/* Clean White Shorts */}
      </mesh>

      {/* Left Leg Block */}
      <mesh ref={leftLegRef} position={[-0.13, -0.38, 0]} castShadow>
        <boxGeometry args={[0.16, 0.28, 0.18]} />
        <meshStandardMaterial color="#6E473B" />
      </mesh>

      {/* Right Leg Block */}
      <mesh ref={rightLegRef} position={[0.13, -0.38, 0]} castShadow>
        <boxGeometry args={[0.16, 0.28, 0.18]} />
        <meshStandardMaterial color="#6E473B" />
      </mesh>

    </group>
  );
};
