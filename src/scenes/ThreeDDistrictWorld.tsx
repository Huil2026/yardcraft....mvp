import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { YardNode } from '../types';

interface ThreeDDistrictWorldProps {
  yardNodes: YardNode[];
  // Ball physics support
  ballRef: React.RefObject<THREE.Mesh | null>;
  ballVelocity: React.RefObject<THREE.Vector3>;
}

export const ThreeDDistrictWorld: React.FC<ThreeDDistrictWorldProps> = ({ 
  yardNodes, 
  ballRef,
  ballVelocity
}) => {
  // Animating smoke cubes rising from the Jerk Chicken grill
  const smokeGroupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    // Animate Jerk stand grill smoke
    if (smokeGroupRef.current) {
      smokeGroupRef.current.children.forEach((cube, idx) => {
        // Staggered rise
        const seed = idx * 1.5;
        const currentY = ((time + seed) % 3) * 0.4;
        cube.position.y = 0.5 + currentY;
        cube.position.x = Math.sin(time * 3 + seed) * 0.1;
        cube.position.z = Math.cos(time * 2 + seed) * 0.1;
        
        // Fade out scale
        const scale = 1 - (currentY / 1.2);
        cube.scale.setScalar(Math.max(0.1, scale * 0.25));
      });
    }

    // Ball rolling deceleration sliding
    if (ballRef.current && ballVelocity.current) {
      // Apply velocity vector
      ballRef.current.position.add(ballVelocity.current);
      
      // Deceleration friction
      ballVelocity.current.multiplyScalar(0.94);
      if (ballVelocity.current.lengthSq() < 0.0001) {
        ballVelocity.current.set(0, 0, 0);
      }

      // Ball boundaries
      const x = ballRef.current.position.x;
      const z = ballRef.current.position.z;
      if (Math.abs(x) > 34) {
        ballRef.current.position.x = Math.sign(x) * 34;
        ballVelocity.current.x *= -0.6; // bounce back
      }
      if (Math.abs(z) > 34) {
        ballRef.current.position.z = Math.sign(z) * 34;
        ballVelocity.current.z *= -0.6; // bounce back
      }

      // Roll animation rotation
      const speed = ballVelocity.current.length();
      if (speed > 0.001) {
        const axis = new THREE.Vector3(-ballVelocity.current.z, 0, ballVelocity.current.x).normalize();
        ballRef.current.rotateOnWorldAxis(axis, speed / 0.15);
      }
    }
  });

  // Fetch status of specific nodes for dynamic rendering
  const getStatus = (id: string) => {
    return yardNodes.find(n => n.id === id)?.status || 'empty';
  };

  return (
    <group>
      {/* 1. HUGE TROPICAL GROUND GRASS PLANE */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[75, 75]} />
        <meshStandardMaterial color="#1E3F20" roughness={1.0} />
      </mesh>

      {/* Decorative grass path details / sandy patches */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 0]}>
        <planeGeometry args={[72, 72]} />
        <meshStandardMaterial color="#224824" roughness={0.95} />
      </mesh>

      {/* 2. SYSTEM OF DIRT ROADS CROSSING */}
      {/* Main North-South Dirt Road */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <planeGeometry args={[4.2, 70]} />
        <meshStandardMaterial color="#8E6941" roughness={0.9} />
      </mesh>
      {/* Tire Tracks */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[-1.2, 0.005, 0]}>
        <planeGeometry args={[0.3, 70]} />
        <meshStandardMaterial color="#6E5030" roughness={0.95} />
      </mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[1.2, 0.005, 0]}>
        <planeGeometry args={[0.3, 70]} />
        <meshStandardMaterial color="#6E5030" roughness={0.95} />
      </mesh>

      {/* East-West road branches */}
      {/* Branch 1 to Miss Ivy's and Rita's */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[-14, 0.002, -10]}>
        <planeGeometry args={[28, 3.2]} />
        <meshStandardMaterial color="#8E6941" roughness={0.9} />
      </mesh>
      {/* Branch 2 to Pearl's and Buju's */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[14, 0.002, -5]}>
        <planeGeometry args={[28, 3.2]} />
        <meshStandardMaterial color="#8E6941" roughness={0.9} />
      </mesh>
      {/* Branch 3 running down to Jerk stand & Shop */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 4]}>
        <planeGeometry args={[20, 2.8]} />
        <meshStandardMaterial color="#8E6941" roughness={0.9} />
      </mesh>

      {/* DYNAMIC PAVEMENT OVERLAY (If Road is Upgraded) */}
      {getStatus('node_road') === 'upgraded' && (
        <group>
          {/* Main paved high-speed road covering */}
          <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
            <planeGeometry args={[4.3, 70]} />
            <meshStandardMaterial color="#333333" roughness={0.8} />
          </mesh>
          {/* Double Yellow center line */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.07, 0.012, 0]}>
            <planeGeometry args={[0.06, 70]} />
            <meshBasicMaterial color="#E5AF19" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.07, 0.012, 0]}>
            <planeGeometry args={[0.06, 70]} />
            <meshBasicMaterial color="#E5AF19" />
          </mesh>
          {/* Side white markers */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.0, 0.01, 0]}>
            <planeGeometry args={[0.08, 70]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.0, 0.01, 0]}>
            <planeGeometry args={[0.08, 70]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          {/* Paved branching to community center */}
          <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, -13]}>
            <planeGeometry args={[4.3, 16]} />
            <meshStandardMaterial color="#333333" roughness={0.8} />
          </mesh>
        </group>
      )}

      {/* 3. ROLLING HILLS AT DISTRICT EDGE (BOXES & SPHERES STYLE) */}
      <group>
        {/* Mountain ridge North */}
        <mesh position={[0, 3, -37.5]}>
          <boxGeometry args={[80, 8, 8]} />
          <meshStandardMaterial color="#163118" roughness={1.0} />
        </mesh>
        <mesh position={[-20, 6, -37]}>
          <sphereGeometry args={[10, 8, 8]} />
          <meshStandardMaterial color="#122B14" />
        </mesh>
        <mesh position={[25, 5, -38]}>
          <sphereGeometry args={[12, 8, 8]} />
          <meshStandardMaterial color="#122B14" />
        </mesh>

        {/* Mountain ridge West */}
        <mesh position={[-37.5, 3, 0]}>
          <boxGeometry args={[8, 8, 80]} />
          <meshStandardMaterial color="#142F16" roughness={1.0} />
        </mesh>
        <mesh position={[-37, 5, -20]}>
          <sphereGeometry args={[11, 8, 8]} />
          <meshStandardMaterial color="#122C14" />
        </mesh>
        <mesh position={[-38, 4, 15]}>
          <sphereGeometry args={[9, 8, 8]} />
          <meshStandardMaterial color="#122C14" />
        </mesh>

        {/* Mountain ridge East */}
        <mesh position={[37.5, 3, 0]}>
          <boxGeometry args={[8, 8, 80]} />
          <meshStandardMaterial color="#142F16" roughness={1.0} />
        </mesh>
        <mesh position={[37, 5, -10]}>
          <sphereGeometry args={[10, 8, 8]} />
          <meshStandardMaterial color="#122B14" />
        </mesh>
        <mesh position={[38, 4, 25]}>
          <sphereGeometry args={[13, 8, 8]} />
          <meshStandardMaterial color="#122B14" />
        </mesh>
      </group>

      {/* 4. DISTRICT PROPERTY WOOD FENCES */}
      <group>
        {/* Simple brown stakes fence lining the road */}
        {[-30, -25, -20, -15, -5, 5, 15, 20, 25, 30].map((zPos, idx) => (
          <group key={`fence-l-${idx}`} position={[-3.0, 0, zPos]}>
            <mesh position={[0, 0.4, 0]}>
              <boxGeometry args={[0.08, 0.9, 0.08]} />
              <meshStandardMaterial color="#5C4033" />
            </mesh>
            {/* rails coupling */}
            <mesh position={[0, 0.6, 2.5]}>
              <boxGeometry args={[0.04, 0.08, 5.0]} />
              <meshStandardMaterial color="#4A3329" />
            </mesh>
            <mesh position={[0, 0.2, 2.5]}>
              <boxGeometry args={[0.04, 0.08, 5.0]} />
              <meshStandardMaterial color="#4A3329" />
            </mesh>
          </group>
        ))}

        {/* Fence on the right side of the main road */}
        {[-30, -25, -18, -12, 12, 18, 25, 30].map((zPos, idx) => (
          <group key={`fence-r-${idx}`} position={[3.0, 0, zPos]}>
            <mesh position={[0, 0.4, 0]}>
              <boxGeometry args={[0.08, 0.9, 0.08]} />
              <meshStandardMaterial color="#5C4033" />
            </mesh>
            <mesh position={[0, 0.6, 2.5]}>
              <boxGeometry args={[0.04, 0.08, 5.0]} />
              <meshStandardMaterial color="#4A3329" />
            </mesh>
            <mesh position={[0, 0.2, 2.5]}>
              <boxGeometry args={[0.04, 0.08, 5.0]} />
              <meshStandardMaterial color="#4A3329" />
            </mesh>
          </group>
        ))}
      </group>

      {/* 5. HOUSES & UNIQUE BUILDINGS COZY YARDS */}
      
      {/* HOUSE A: MISS IVY'S COTTAGE (At coordinates: [-10, 0, -16]) */}
      <group position={[-10, 0, -16]}>
        {getStatus('node_house_ivy') === 'damaged' ? (
          // Leaking rusty cabin
          <group>
            {/* Dirt outline */}
            <mesh position={[0, 0.01, 0]}>
              <boxGeometry args={[4.2, 0.03, 4.2]} />
              <meshStandardMaterial color="#3E2A12" />
            </mesh>
            {/* Damaged walls */}
            <mesh position={[0, 1.0, 0]}>
              <boxGeometry args={[3.8, 2.0, 3.8]} />
              <meshStandardMaterial color="#D1B07C" roughness={0.8} />
            </mesh>
            {/* Crack lines represent broken boards */}
            <mesh position={[0, 1.4, 1.91]}>
              <boxGeometry args={[2.5, 0.1, 0.05]} />
              <meshStandardMaterial color="#6B512F" />
            </mesh>
            {/* Rusted roof slates */}
            <mesh position={[0, 2.1, 0]} rotation={[0.1, 0, 0]}>
              <boxGeometry args={[4.2, 0.2, 2.3]} />
              <meshStandardMaterial color="#9B3213" roughness={0.8} />
            </mesh>
            <mesh position={[0, 2.1, 0]} rotation={[-0.1, 0, 0]}>
              <boxGeometry args={[4.2, 0.2, 2.3]} />
              <meshStandardMaterial color="#884433" roughness={0.9} />
            </mesh>
            {/* Dripping bucket decorative */}
            <mesh position={[1.4, 0.2, 1.4]}>
              <cylinderGeometry args={[0.2, 0.15, 0.4, 6]} />
              <meshStandardMaterial color="#7F8C8D" />
            </mesh>
          </group>
        ) : (
          // Upgraded shining gold trim cottage!
          <group>
            {/* Foundation stone */}
            <mesh position={[0, 0.1, 0]}>
              <boxGeometry args={[4.3, 0.2, 4.3]} />
              <meshStandardMaterial color="#E5AF19" roughness={0.5} />
            </mesh>
            {/* Modern tropical board siding walls */}
            <mesh position={[0, 1.1, 0]}>
              <boxGeometry args={[3.8, 2.0, 3.8]} />
              <meshStandardMaterial color="#0284C7" roughness={0.5} />
            </mesh>
            {/* Shiny zinc roof upgraded */}
            <mesh position={[0, 2.2, 0]} rotation={[0.25, 0, 0]}>
              <boxGeometry args={[4.4, 0.15, 2.4]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.1} metalness={0.7} />
            </mesh>
            <mesh position={[0, 2.2, 0]} rotation={[-0.25, 0, 0]}>
              <boxGeometry args={[4.4, 0.15, 2.4]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.1} metalness={0.7} />
            </mesh>
            {/* Shiny white door & cute glass windows */}
            <mesh position={[0, 0.8, 1.91]}>
              <boxGeometry args={[0.9, 1.6, 0.1]} />
              <meshStandardMaterial color="#FFFFFF" />
            </mesh>
            {/* Tiny solar panel on the roof */}
            <mesh position={[0.8, 2.4, -0.6]} rotation={[0.25, 0, 0]}>
              <boxGeometry args={[1.2, 0.08, 0.8]} />
              <meshStandardMaterial color="#1E3A8A" metalness={0.9} roughness={0.1} />
            </mesh>
          </group>
        )}
      </group>

      {/* HOUSE B: GRANNY PEARL'S HOUSE (At coordinates: [11, 0, -11]) */}
      <group position={[11, 0, -11]}>
        {/* Cozy Jamaican board house with sitting bench */}
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[4.0, 0.1, 4.0]} />
          <meshStandardMaterial color="#44403C" />
        </mesh>
        {/* Yellow exterior timber paint */}
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[3.6, 2.0, 3.6]} />
          <meshStandardMaterial color="#EAB308" roughness={0.6} />
        </mesh>
        {/* Emerald green roof gable */}
        <mesh position={[0, 2.15, 0]} rotation={[0.2, 0.2, 0.1]}>
          <boxGeometry args={[4.0, 0.2, 4.0]} />
          <meshStandardMaterial color="#0F766E" />
        </mesh>
        {/* White doorway entry */}
        <mesh position={[-1.2, 0.8, 1.81]}>
          <boxGeometry args={[0.8, 1.5, 0.1]} />
          <meshStandardMaterial color="#FAFAF9" />
        </mesh>
        {/* Rocking porch bench */}
        <group position={[0.8, 0.25, 2.1]} rotation={[0, -0.3, 0]}>
          {/* Seat */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[1.0, 0.08, 0.4]} />
            <meshStandardMaterial color="#78350F" />
          </mesh>
          {/* Back */}
          <mesh position={[0, 0.35, -0.17]}>
            <boxGeometry args={[1.0, 0.6, 0.08]} />
            <meshStandardMaterial color="#78350F" />
          </mesh>
        </group>
      </group>

      {/* HOUSE C: UNCLE RAS' FARM COTTAGE (At coordinates: [-13, 0, 11]) */}
      <group position={[-13, 0, 11]}>
        {/* Herb yard with organic soil and green thatched roof cabin */}
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[4.2, 0.1, 4.2]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        {/* Natural wooden board walls */}
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[3.8, 2.0, 3.8]} />
          <meshStandardMaterial color="#854D0E" roughness={0.9} />
        </mesh>
        {/* Green thatched/palm leaf roof */}
        <mesh position={[0, 2.1, 0]}>
          <coneGeometry args={[2.8, 1.5, 4]} />
          <meshStandardMaterial color="#14532D" roughness={1.0} />
        </mesh>
        {/* Red, Gold, Green dynamic banners flapping */}
        <mesh position={[0, 2.9, 0]}>
          <boxGeometry args={[0.2, 0.2, 0.2]} />
          <meshStandardMaterial color="#DC2626" />
        </mesh>
        {/* Herb flowerbeds around house */}
        {[-1.8, 0, 1.8].map((offset, idx) => (
          <mesh key={`herb-${idx}`} position={[offset, 0.15, 2.1]}>
            <boxGeometry args={[0.6, 0.3, 0.4]} />
            <meshStandardMaterial color="#15803D" />
          </mesh>
        ))}
      </group>

      {/* HOUSE D: COUSIN BUJU'S ZINC CABIN (At coordinates: [14, 0, 14]) */}
      <group position={[14, 0, 14]}>
        {/* Wooden framing sheeted with metal zinc sidings */}
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[3.8, 0.1, 3.8]} />
          <meshStandardMaterial color="#292524" />
        </mesh>
        <mesh position={[0, 0.95, 0]}>
          <boxGeometry args={[3.4, 1.8, 3.4]} />
          <meshStandardMaterial color="#64748B" roughness={0.3} metalness={0.6} />
        </mesh>
        {/* Flat style zinc roof sloping backwards */}
        <mesh position={[0, 1.9, 0]} rotation={[0.15, 0, 0]}>
          <boxGeometry args={[3.8, 0.1, 3.8]} />
          <meshStandardMaterial color="#475569" roughness={0.2} metalness={0.7} />
        </mesh>
        {/* Red painted front door */}
        <mesh position={[0.6, 0.75, 1.71]}>
          <boxGeometry args={[0.75, 1.4, 0.1]} />
          <meshStandardMaterial color="#991B1B" />
        </mesh>
      </group>

      {/* HOUSE E: SISTER RITA'S BLUE BOARD COTTAGE (At coordinates: [-15, 0, -2]) */}
      <group position={[-15, 0, -2]}>
        {/* Traditional Caribbean turquoise board house design */}
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[4.0, 0.1, 4.0]} />
          <meshStandardMaterial color="#292524" />
        </mesh>
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[3.6, 2.0, 3.6]} />
          <meshStandardMaterial color="#0284C7" roughness={0.7} />
        </mesh>
        {/* Soft pink roof structure */}
        <mesh position={[0, 2.15, 0]} rotation={[-0.2, 0, 0]}>
          <boxGeometry args={[4.0, 0.15, 4.2]} />
          <meshStandardMaterial color="#DB2777" roughness={0.6} />
        </mesh>
        {/* Symmetrical white framed windows */}
        <mesh position={[1.1, 1.2, 1.81]}>
          <boxGeometry args={[0.6, 0.6, 0.05]} />
          <meshStandardMaterial color="#F8FAFC" />
        </mesh>
        <mesh position={[-1.1, 1.2, 1.81]}>
          <boxGeometry args={[0.6, 0.6, 0.05]} />
          <meshStandardMaterial color="#F8FAFC" />
        </mesh>
        <mesh position={[0, 0.8, 1.81]}>
          <boxGeometry args={[0.8, 1.5, 0.06]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
      </group>

      {/* 6. EXPANSIVE LANDMARKS: RECREATIONAL STALLS & SHOPS */}
      
      {/* JERK CHICKEN GRILL STAND (At coordinates: [-6, 0, 4.5]) */}
      <group position={[-6, 0, 4.5]}>
        {/* Concrete/gravel deck platform */}
        <mesh receiveShadow position={[0, 0.05, 0]}>
          <boxGeometry args={[3.8, 0.1, 3.2]} />
          <meshStandardMaterial color="#4A4A4A" roughness={0.9} />
        </mesh>
        {/* Jerk Barrel BBQ Grill block */}
        <group position={[-0.8, 0.45, 0]}>
          <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.3, 0.3, 0.9, 12]} />
            <meshStandardMaterial color="#1E1E1E" roughness={0.8} />
          </mesh>
          {/* Metal stands */}
          <mesh position={[-0.4, -0.3, 0]}>
            <boxGeometry args={[0.05, 0.5, 0.05]} />
            <meshStandardMaterial color="#555" />
          </mesh>
          <mesh position={[0.4, -0.3, 0]}>
            <boxGeometry args={[0.05, 0.5, 0.05]} />
            <meshStandardMaterial color="#555" />
          </mesh>

          {/* Bobbing Smoke Group */}
          <group ref={smokeGroupRef}>
            {[1, 2, 3, 4].map((idx) => (
              <mesh key={`smoke-${idx}`} position={[0, 0.5 + idx * 0.3, 0]}>
                <boxGeometry args={[0.2, 0.2, 0.2]} />
                <meshStandardMaterial color="#CCCCCC" transparent opacity={0.65} />
              </mesh>
            ))}
          </group>
        </group>

        {/* Counter stand desk */}
        <mesh position={[0.6, 0.45, 0.5]}>
          <boxGeometry args={[0.8, 0.8, 1.8]} />
          <meshStandardMaterial color="#EA580C" />
        </mesh>
        
        {/* Jerk Stall Roof cover */}
        <mesh position={[0, 1.7, 0]}>
          <boxGeometry args={[3.2, 0.08, 2.6]} />
          <meshStandardMaterial color="#78350F" />
        </mesh>
        {/* Wooden columns supporting roof */}
        {[-1.4, 1.4].map((x) => (
          [-1.0, 1.0].map((z) => (
            <mesh key={`c-${x}-${z}`} position={[x, 0.8, z]}>
              <cylinderGeometry args={[0.04, 0.04, 1.6, 5]} />
              <meshStandardMaterial color="#5C4033" />
            </mesh>
          ))
        ))}
        {/* Brand Signboard */}
        <mesh position={[0, 1.9, 1.3]}>
          <boxGeometry args={[2.0, 0.35, 0.06]} />
          <meshStandardMaterial color="#EAB308" />
        </mesh>
      </group>

      {/* CHINEY CORNER SHOP (At coordinates: [7.5, 0, 3.5]) */}
      <group position={[7.5, 0, 3.5]}>
        {/* Yellow concrete brick shop with a customer counter */}
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[4.5, 0.1, 4.0]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        {/* Bright colorful shop walls */}
        <mesh position={[0, 1.15, 0]}>
          <boxGeometry args={[4.0, 2.2, 3.6]} />
          <meshStandardMaterial color="#10B981" roughness={0.5} />
        </mesh>
        {/* Painted yellow awning cover over window */}
        <mesh position={[0, 1.9, 1.9]} rotation={[0.4, 0, 0]}>
          <boxGeometry args={[4.2, 0.1, 1.0]} />
          <meshStandardMaterial color="#EF4444" />
        </mesh>
        {/* Counter viewport */}
        <mesh position={[0, 1.0, 1.81]}>
          <boxGeometry args={[2.6, 0.9, 0.05]} />
          <meshStandardMaterial color="#78350F" />
        </mesh>
        {/* Crates of tropical fruits (mangoes, coconuts) lying outside */}
        <group position={[1.8, 0.2, 1.8]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.6, 0.3, 0.4]} />
            <meshStandardMaterial color="#854D0E" />
          </mesh>
          {/* coconuts inside crate */}
          <mesh position={[0, 0.15, 0]}>
            <sphereGeometry args={[0.13, 5, 5]} />
            <meshStandardMaterial color="#224824" />
          </mesh>
        </group>
      </group>

      {/* 7. DYNAMIC MISSION PROJECTS: CC CENTER, WATER AND HEALTH CLINIC */}
      
      {/* DEVELOPMENT SITE A: COMMUNITY CENTER DOMINO LOT (At: [0, 0, -22]) */}
      <group position={[0, 0, -22]}>
        {getStatus('node_community_center') === 'empty' ? (
          // Empty patch with construction surveyor tags
          <group>
            {/* Warning outline */}
            <mesh position={[0, 0.015, 0]}>
              <boxGeometry args={[6.5, 0.02, 5.0]} />
              <meshStandardMaterial color="#F59E0B" transparent opacity={0.3} />
            </mesh>
            {/* Surveyor flags */}
            {[-3, 3].map((x) => (
              [-2.2, 2.2].map((z) => (
                <mesh key={`sv-${x}-${z}`} position={[x, 0.3, z]}>
                  <cylinderGeometry args={[0.015, 0.015, 0.6, 4]} />
                  <meshStandardMaterial color="#E2E8F0" />
                </mesh>
              ))
            ))}
          </group>
        ) : (
          // Complete glorious Caribbean Domino Shed!
          <group>
            {/* Smooth tiled matching concrete floor */}
            <mesh receiveShadow position={[0, 0.08, 0]}>
              <boxGeometry args={[7.0, 0.14, 5.5]} />
              <meshStandardMaterial color="#3E2723" roughness={0.3} />
            </mesh>
            {/* Heavy wood columns supporting */}
            {[-3.2, 3.2].map((x) => (
              [-2.4, 2.4].map((z) => (
                <mesh key={`col-${x}-${z}`} position={[x, 1.15, z]}>
                  <cylinderGeometry args={[0.09, 0.12, 2.2, 6]} />
                  <meshStandardMaterial color="#78350F" roughness={0.8} />
                </mesh>
              ))
            ))}
            {/* Grand Zinc Gable Roof */}
            <mesh position={[0, 2.8, 0]} rotation={[0.2, 0, 0]}>
              <boxGeometry args={[7.4, 0.15, 3.2]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.1} metalness={0.7} />
            </mesh>
            <mesh position={[0, 2.8, 0]} rotation={[-0.2, 0, 0]}>
              <boxGeometry args={[7.4, 0.15, 3.2]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.1} metalness={0.7} />
            </mesh>
            
            {/* Central Domino Table with 4 chairs! */}
            <group position={[0, 0.45, 0]}>
              {/* Table Top */}
              <mesh position={[0, 0.25, 0]}>
                <boxGeometry args={[1.5, 0.08, 1.5]} />
                <meshStandardMaterial color="#1E5236" roughness={0.5} />
              </mesh>
              <mesh position={[0, -0.1, 0]}>
                <cylinderGeometry args={[0.08, 0.15, 0.6, 6]} />
                <meshStandardMaterial color="#3E2723" />
              </mesh>
              {/* Domino pieces laying down in group */}
              <mesh position={[0, 0.3, 0]} rotation={[-Math.PI/2, 0, 0.4]}>
                <boxGeometry args={[0.15, 0.08, 0.03]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
              </mesh>
              <mesh position={[0.2, 0.3, 0.1]} rotation={[-Math.PI/2, 0, -0.3]}>
                <boxGeometry args={[0.15, 0.08, 0.03]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
              </mesh>
            </group>
          </group>
        )}
      </group>

      {/* DEVELOPMENT SITE B: WATER HARVESTING DRUMS LOT (At: [14, 0, -2]) */}
      <group position={[14, 0, -2]}>
        {(getStatus('node_water') === 'empty' || getStatus('node_water') === 'locked') ? (
          // Locked empty grass lot
          <group>
            <mesh position={[0, 0.01, 0]}>
              <boxGeometry args={[3.2, 0.02, 3.2]} />
              <meshStandardMaterial color="#1E293B" transparent opacity={0.3} />
            </mesh>
          </group>
        ) : (
          // Completed upgraded large Rain Harvesting tank & blue collection drums!
          <group>
            {/* Metal pad foundation */}
            <mesh position={[0, 0.08, 0]}>
              <boxGeometry args={[3.5, 0.15, 3.5]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
            {/* The main Black Water Tank cylindrical block */}
            <mesh position={[0, 1.15, 0]}>
              <cylinderGeometry args={[0.9, 0.9, 2.0, 12]} />
              <meshStandardMaterial color="#0F172A" roughness={0.4} />
            </mesh>
            {/* Upgraded Silver metal pipes supplying */}
            <mesh position={[-0.8, 1.2, 0]} rotation={[0, 0, Math.PI / 4]}>
              <cylinderGeometry args={[0.07, 0.07, 1.2, 6]} />
              <meshStandardMaterial color="#94A3B8" metalness={0.8} />
            </mesh>
            {/* Blue Capture Drums */}
            {[-1.2, 1.2].map((x) => (
              <group key={`drum-${x}`} position={[x, 0.5, 1.0]}>
                <mesh>
                  <cylinderGeometry args={[0.3, 0.3, 0.8, 8]} />
                  <meshStandardMaterial color="#0284C7" roughness={0.3} />
                </mesh>
                <mesh position={[0, 0.42, 0]}>
                  <cylinderGeometry args={[0.26, 0.26, 0.04, 8]} />
                  <meshStandardMaterial color="#0F172A" />
                </mesh>
              </group>
            ))}
          </group>
        )}
      </group>

      {/* DEVELOPMENT SITE C: HEALTH CLINIC LOT (At: [14, 0, 5.0]) */}
      <group position={[14, 0, 8.5]}>
        {(getStatus('node_clinic') === 'empty' || getStatus('node_clinic') === 'locked') ? (
          // Locked empty clinic grass lot
          <group>
            <mesh position={[0, 0.01, 0]}>
              <boxGeometry args={[4.2, 0.02, 3.6]} />
              <meshStandardMaterial color="#1E293B" transparent opacity={0.15} />
            </mesh>
          </group>
        ) : (
          // Completed upgraded high-grade dispensary clinic building!
          <group>
            {/* Slabs foundation */}
            <mesh position={[0, 0.08, 0]}>
              <boxGeometry args={[4.6, 0.15, 4.0]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
            {/* White clean concrete brick walls */}
            <mesh position={[0, 1.15, 0]}>
              <boxGeometry args={[3.8, 2.0, 3.4]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.6} />
            </mesh>
            {/* Red Cross Emblem on side */}
            <mesh position={[0, 1.25, 1.71]}>
              <boxGeometry args={[0.2, 0.7, 0.05]} />
              <meshStandardMaterial color="#DC2626" />
            </mesh>
            <mesh position={[0, 1.25, 1.71]} rotation={[0, 0, Math.PI / 2]}>
              <boxGeometry args={[0.2, 0.7, 0.05]} />
              <meshStandardMaterial color="#DC2626" />
            </mesh>
            {/* Flat tech roof with solar electricity connections */}
            <mesh position={[0, 2.2, 0]}>
              <boxGeometry args={[4.2, 0.15, 3.8]} />
              <meshStandardMaterial color="#1E293B" />
            </mesh>
            {/* Clinic dynamic solar energy array */}
            <mesh position={[1.0, 2.35, -0.6]} rotation={[0.2, 0.4, 0]}>
              <boxGeometry args={[0.8, 0.08, 0.6]} />
              <meshStandardMaterial color="#1E3A8A" metalness={0.9} />
            </mesh>
          </group>
        )}
      </group>

      {/* 8. FOOTBALL FIELD (SPORTS LAWN) (At Z: 20 to 32, X: -22 to -6) */}
      <group position={[-16, 0.01, 22]}>
        {/* Field turf layer */}
        <mesh receiveShadow position={[0, 0, 0]}>
          <boxGeometry args={[14, 0.04, 18]} />
          <meshStandardMaterial color="#14532D" roughness={0.9} />
        </mesh>
        
        {/* Chalk lines drawn in white (symmetrical) */}
        {/* Border rectangle */}
        <mesh position={[0, 0.025, 0]}>
          <boxGeometry args={[13.6, 0.01, 17.6]} />
          <meshStandardMaterial color="#CCCCCC" transparent opacity={0.2} />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <boxGeometry args={[13.4, 0.01, 17.4]} />
          <meshStandardMaterial color="#14532D" />
        </mesh>
        {/* Halfway line */}
        <mesh position={[0, 0.027, 0]}>
          <boxGeometry args={[13.4, 0.01, 0.15]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        {/* Center circle */}
        <mesh position={[0, 0.027, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.8, 1.9, 24]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>

        {/* GOALPOST NORTH */}
        <group position={[0, 0, -8.7]}>
          {/* Main crossbar */}
          <mesh position={[0, 1.3, 0]}>
            <boxGeometry args={[3.2, 0.08, 0.08]} />
            <meshStandardMaterial color="#FAFAF9" />
          </mesh>
          {/* Vertical poles */}
          <mesh position={[-1.6, 0.65, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1.3, 5]} />
            <meshStandardMaterial color="#FAFAF9" />
          </mesh>
          <mesh position={[1.6, 0.65, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1.3, 5]} />
            <meshStandardMaterial color="#FAFAF9" />
          </mesh>
        </group>

        {/* GOALPOST SOUTH */}
        <group position={[0, 0, 8.7]}>
          {/* Main crossbar */}
          <mesh position={[0, 1.3, 0]}>
            <boxGeometry args={[3.2, 0.08, 0.08]} />
            <meshStandardMaterial color="#FAFAF9" />
          </mesh>
          {/* Vertical poles */}
          <mesh position={[-1.6, 0.65, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1.3, 5]} />
            <meshStandardMaterial color="#FAFAF9" />
          </mesh>
          <mesh position={[1.6, 0.65, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1.3, 5]} />
            <meshStandardMaterial color="#FAFAF9" />
          </mesh>
        </group>

        {/* FREE-MOVING FOOTBALL IN CENTER */}
        <group position={[0, 0, 0]}>
          <mesh ref={ballRef} position={[0, 0.16, 0]} castShadow>
            <sphereGeometry args={[0.15, 8, 8]} />
            <meshStandardMaterial color="#FAFAF9" roughness={0.3} />
          </mesh>
        </group>
      </group>

      {/* 9. SCATTERED VEGETATION: PALMS & MANGO TREES */}
      <group>
        {/* Palm tree 1 (Back left) */}
        <group position={[-25, 0, -25]}>
          <mesh position={[0, 2.0, 0]}>
            <cylinderGeometry args={[0.1, 0.2, 4.0, 6]} />
            <meshStandardMaterial color="#5C4033" roughness={0.9} />
          </mesh>
          <group position={[0, 4.1, 0]}>
            {[0, 1.25, 2.5, 3.8].map((rot) => (
              <mesh key={`p-leaf1-${rot}`} rotation={[0.4, rot, 0]} position={[0, 0.1, 0.6]}>
                <boxGeometry args={[0.4, 0.08, 1.6]} />
                <meshStandardMaterial color="#14532D" />
              </mesh>
            ))}
          </group>
          {/* some coconuts */}
          <mesh position={[0.2, 3.9, 0.2]}>
            <sphereGeometry args={[0.18, 5, 5]} />
            <meshStandardMaterial color="#EAB308" />
          </mesh>
        </group>

        {/* Palm tree 2 (Near sports field) */}
        <group position={[-5, 0, 26]}>
          <mesh position={[0, 1.8, 0]}>
            <cylinderGeometry args={[0.1, 0.18, 3.6, 6]} />
            <meshStandardMaterial color="#5C4033" roughness={0.9} />
          </mesh>
          <group position={[0, 3.6, 0]}>
            {[0, 1.2, 2.4, 3.6].map((rot) => (
              <mesh key={`p-leaf2-${rot}`} rotation={[0.3, rot, 0]} position={[0, 0.1, 0.55]}>
                <boxGeometry args={[0.3, 0.06, 1.4]} />
                <meshStandardMaterial color="#166534" />
              </mesh>
            ))}
          </group>
        </group>

        {/* Mango Tree 3 (Big round canopy near Pearl's cabin) */}
        <group position={[22, 0, -18]}>
          {/* Heavy brown trunk */}
          <mesh position={[0, 1.3, 0]}>
            <cylinderGeometry args={[0.25, 0.4, 2.6, 6]} />
            <meshStandardMaterial color="#451A03" />
          </mesh>
          {/* Big round voxel sphere foliage */}
          <mesh position={[0, 3.1, 0]}>
            <sphereGeometry args={[2.0, 6, 6]} />
            <meshStandardMaterial color="#15803D" roughness={0.8} />
          </mesh>
          {/* Hanging golden mangoes */}
          <mesh position={[0.8, 2.3, 1.2]}>
            <sphereGeometry args={[0.12, 4, 4]} />
            <meshStandardMaterial color="#F97316" />
          </mesh>
          <mesh position={[-1.2, 2.0, -0.6]}>
            <sphereGeometry args={[0.12, 4, 4]} />
            <meshStandardMaterial color="#EAB308" />
          </mesh>
        </group>
      </group>

    </group>
  );
};
