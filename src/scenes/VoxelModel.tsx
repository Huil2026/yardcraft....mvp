import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface VoxelModelProps {
  type: 'house' | 'road' | 'community_center' | 'water' | 'clinic';
  status: 'damaged' | 'dirt' | 'empty' | 'basic' | 'upgraded' | 'locked';
  rotation?: number; // degrees: 0, 90, 180, 270
}

export const VoxelModel: React.FC<VoxelModelProps> = ({ type, status, rotation = 0 }) => {
  const groupRef = useRef<THREE.Group>(null);

  // Convert degrees to radians
  const radRotation = (rotation * Math.PI) / 180;

  // Gentle hover/sway animation to make the village feel active and alive!
  useFrame((state) => {
    if (!groupRef.current) return;
    const time = state.clock.getElapsedTime();

    // Rotate simple props or wobble things slightly
    const windMill = groupRef.current.getObjectByName('windmill');
    if (windMill) {
      windMill.rotation.y = time * 2;
    }

    const constructionDust = groupRef.current.getObjectByName('dust');
    if (constructionDust) {
      constructionDust.position.y = Math.sin(time * 6) * 0.05 + 0.1;
    }
  });

  return (
    <group ref={groupRef} rotation={[0, radRotation, 0]}>
      
      {/* ==================== ROAD NODE ==================== */}
      {type === 'road' && (
        <group>
          {status === 'dirt' ? (
            // Simple rural Jamaican dirt track
            <group>
              {/* Main dirt road block */}
              <mesh position={[0, -0.32, 0]}>
                <boxGeometry args={[1.5, 0.25, 6.0]} />
                <meshStandardMaterial color="#8B6E52" roughness={1.0} />
              </mesh>
              {/* Wheel ruts (darker brown strips) */}
              <mesh position={[-0.4, -0.19, 0]}>
                <boxGeometry args={[0.2, 0.02, 6.0]} />
                <meshStandardMaterial color="#5E4834" roughness={1.0} />
              </mesh>
              <mesh position={[0.4, -0.19, 0]}>
                <boxGeometry args={[0.2, 0.02, 6.0]} />
                <meshStandardMaterial color="#5E4834" roughness={1.0} />
              </mesh>
              {/* Little dry pebbles */}
              <mesh position={[-0.6, -0.18, -1.2]}>
                <boxGeometry args={[0.1, 0.06, 0.1]} />
                <meshStandardMaterial color="#A3A3A3" />
              </mesh>
              <mesh position={[0.5, -0.18, 1.8]}>
                <boxGeometry args={[0.15, 0.08, 0.12]} />
                <meshStandardMaterial color="#737373" />
              </mesh>
              <mesh position={[-0.1, -0.18, 0.8]}>
                <boxGeometry args={[0.08, 0.05, 0.08]} />
                <meshStandardMaterial color="#D4D4D4" />
              </mesh>
            </group>
          ) : (
            // High-grade paved asphalt highway
            <group>
              {/* Main asphalt block */}
              <mesh position={[0, -0.32, 0]}>
                <boxGeometry args={[1.52, 0.26, 6.0]} />
                <meshStandardMaterial color="#222" roughness={0.8} />
              </mesh>
              {/* Double yellow lines (Kingston highway look) */}
              <mesh position={[-0.05, -0.18, 0]}>
                <boxGeometry args={[0.04, 0.02, 6.0]} />
                <meshStandardMaterial color="#E5AF19" roughness={0.5} />
              </mesh>
              <mesh position={[0.05, -0.18, 0]}>
                <boxGeometry args={[0.04, 0.02, 6.0]} />
                <meshStandardMaterial color="#E5AF19" roughness={0.5} />
              </mesh>
              {/* Painted white side lanes */}
              <mesh position={[-0.66, -0.18, 0]}>
                <boxGeometry args={[0.03, 0.02, 6.0]} />
                <meshStandardMaterial color="#FFF" roughness={0.6} />
              </mesh>
              <mesh position={[0.66, -0.18, 0]}>
                <boxGeometry args={[0.03, 0.02, 6.0]} />
                <meshStandardMaterial color="#FFF" roughness={0.6} />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* ==================== RESIDENTIAL HOUSE NODE ==================== */}
      {type === 'house' && (
        <group>
          {status === 'damaged' && (
            // Miss Ivy's Broken, rusted shanty before construction
            <group position={[0, 0, 0]}>
              {/* Crumbling cement block columns */}
              <mesh position={[0, 0.05, 0]}>
                <boxGeometry args={[1.0, 0.12, 1.0]} />
                <meshStandardMaterial color="#555" roughness={1.0} />
              </mesh>
              {/* Discolored rotten wood walls */}
              <mesh position={[0, 0.45, 0]}>
                <boxGeometry args={[0.88, 0.7, 0.88]} />
                <meshStandardMaterial color="#78350F" roughness={1.0} />
              </mesh>
              {/* Cracked siding panels */}
              <mesh position={[0.45, 0.45, 0.1]} rotation={[0, 0, 0.1]}>
                <boxGeometry args={[0.02, 0.4, 0.2]} />
                <meshStandardMaterial color="#451A03" />
              </mesh>
              <mesh position={[-0.45, 0.35, -0.2]}>
                <boxGeometry args={[0.02, 0.3, 0.3]} />
                <meshStandardMaterial color="#1c1917" />
              </mesh>
              {/* Rusted metal corrugated roof sheet slanting down (leaky) */}
              <group position={[0, 0.8, 0]} rotation={[0.05, 0, -0.1]}>
                <mesh position={[0, 0, 0]}>
                  <boxGeometry args={[1.0, 0.03, 1.0]} />
                  <meshStandardMaterial color="#B45309" roughness={0.9} metalness={0.6} />
                </mesh>
                {/* Hole details (dark spots) */}
                <mesh position={[0.2, 0.02, 0.2]}>
                  <boxGeometry args={[0.15, 0.01, 0.1]} />
                  <meshStandardMaterial color="#000" />
                </mesh>
              </group>
              {/* Crooked brown broken door */}
              <mesh position={[0, 0.35, 0.45]} rotation={[0, 0.15, -0.05]}>
                <boxGeometry args={[0.22, 0.5, 0.02]} />
                <meshStandardMaterial color="#3E2723" />
              </mesh>
            </group>
          )}

          {status === 'basic' && (
            // Standard wood cottage style (Uncle Ras or Granny Pearl)
            <group position={[0, 0, 0]}>
              {/* Brick foundation */}
              <mesh position={[0, 0.05, 0]}>
                <boxGeometry args={[1.1, 0.14, 1.1]} />
                <meshStandardMaterial color="#78716C" roughness={0.8} />
              </mesh>
              {/* Lovely wooden panel siding (Caribbean coral pink or orange color) */}
              <mesh position={[0, 0.52, 0]}>
                <boxGeometry args={[0.9, 0.8, 0.9]} />
                <meshStandardMaterial color="#EA580C" roughness={0.7} />
              </mesh>
              {/* Simple neat zinc sheet roof with a clear pitch */}
              <group position={[0, 0.92, 0]}>
                <mesh position={[-0.24, 0.12, 0]} rotation={[0, 0, -Math.PI / 6]}>
                  <boxGeometry args={[0.62, 0.03, 1.02]} />
                  <meshStandardMaterial color="#94A3B8" roughness={0.4} metalness={0.6} />
                </mesh>
                <mesh position={[0.24, 0.12, 0]} rotation={[0, 0, Math.PI / 6]}>
                  <boxGeometry args={[0.62, 0.03, 1.02]} />
                  <meshStandardMaterial color="#94A3B8" roughness={0.4} metalness={0.6} />
                </mesh>
              </group>
              {/* Main door (Green) */}
              <mesh position={[0, 0.42, 0.46]}>
                <boxGeometry args={[0.24, 0.52, 0.02]} />
                <meshStandardMaterial color="#15803D" roughness={0.6} />
              </mesh>
              {/* Little shutter windows */}
              <mesh position={[0.3, 0.55, 0.46]}>
                <boxGeometry args={[0.16, 0.22, 0.02]} />
                <meshStandardMaterial color="#EAB308" />
              </mesh>
              <mesh position={[-0.3, 0.55, 0.46]}>
                <boxGeometry args={[0.16, 0.22, 0.02]} />
                <meshStandardMaterial color="#EAB308" />
              </mesh>
            </group>
          )}

          {status === 'upgraded' && (
            // Fully upgraded premium tycoon tropical bungalow cottage (With Solar panels, water attachments & paint!)
            <group position={[0, 0, 0]}>
              {/* Solid clean white concrete block foundation */}
              <mesh position={[0, 0.06, 0]}>
                <boxGeometry args={[1.2, 0.16, 1.2]} />
                <meshStandardMaterial color="#E2E8F0" roughness={0.4} />
              </mesh>
              {/* Splendid emerald green concrete-painted walls */}
              <mesh position={[0, 0.6, 0]}>
                <boxGeometry args={[1.0, 0.9, 1.0]} />
                <meshStandardMaterial color="#047857" roughness={0.4} />
              </mesh>
              {/* Front porch canopy columns */}
              <mesh position={[-0.45, 0.4, 0.52]}>
                <cylinderGeometry args={[0.03, 0.03, 0.7]} />
                <meshStandardMaterial color="#EAB308" />
              </mesh>
              <mesh position={[0.45, 0.4, 0.52]}>
                <cylinderGeometry args={[0.03, 0.03, 0.7]} />
                <meshStandardMaterial color="#EAB308" />
              </mesh>
              {/* Dual tone red shingles pitched roof */}
              <group position={[0, 1.04, 0]}>
                <mesh position={[-0.26, 0.14, 0]} rotation={[0, 0, -Math.PI / 6]}>
                  <boxGeometry args={[0.68, 0.04, 1.14]} />
                  <meshStandardMaterial color="#DC2626" roughness={0.5} />
                </mesh>
                <mesh position={[0.26, 0.14, 0]} rotation={[0, 0, Math.PI / 6]}>
                  <boxGeometry args={[0.68, 0.04, 1.14]} />
                  <meshStandardMaterial color="#DC2626" roughness={0.5} />
                </mesh>
                
                {/* High tech shiny Solar Panel fixed on top of the roof! */}
                <mesh position={[0.15, 0.32, 0.1]} rotation={[0, 0, Math.PI / 6]} scale={[0.4, 0.05, 0.6]}>
                  <boxGeometry args={[1, 1, 1]} />
                  <meshStandardMaterial color="#1E3A8A" metalness={0.9} roughness={0.1} emissive="#1D4ED8" emissiveIntensity={0.2} />
                </mesh>
              </group>
              {/* Grand golden varnished door */}
              <mesh position={[0, 0.48, 0.51]}>
                <boxGeometry args={[0.26, 0.6, 0.02]} />
                <meshStandardMaterial color="#D97706" roughness={0.3} />
              </mesh>
              {/* Double glass panes glazed windows */}
              <mesh position={[0.34, 0.6, 0.51]}>
                <boxGeometry args={[0.2, 0.3, 0.02]} />
                <meshStandardMaterial color="#BAE6FD" metalness={0.8} roughness={0.1} transparent opacity={0.7} />
              </mesh>
              <mesh position={[-0.34, 0.6, 0.51]}>
                <boxGeometry args={[0.2, 0.3, 0.02]} />
                <meshStandardMaterial color="#BAE6FD" metalness={0.8} roughness={0.1} transparent opacity={0.7} />
              </mesh>
              {/* Little flower flowerpot pots near the entrance! */}
              <mesh position={[0.4, 0.18, 0.54]}>
                <cylinderGeometry args={[0.08, 0.06, 0.12]} />
                <meshStandardMaterial color="#78350F" />
              </mesh>
              <mesh position={[0.4, 0.28, 0.54]}>
                <sphereGeometry args={[0.08, 5, 5]} />
                <meshStandardMaterial color="#EF4444" />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* ==================== COMMUNITY CENTER NODE ==================== */}
      {type === 'community_center' && (
        <group>
          {status === 'empty' ? (
            // Empty lot proposed site
            <group position={[0, 0, 0]}>
              {/* Sandy dynamic floor */}
              <mesh position={[0, 0.02, 0]}>
                <boxGeometry args={[1.5, 0.05, 1.5]} />
                <meshStandardMaterial color="#A16207" roughness={0.9} />
              </mesh>
              {/* Proposed outline stakes */}
              <mesh position={[-0.6, 0.2, -0.6]}>
                <boxGeometry args={[0.05, 0.4, 0.05]} />
                <meshStandardMaterial color="#BBF7D0" />
              </mesh>
              <mesh position={[0.6, 0.2, -0.6]}>
                <boxGeometry args={[0.05, 0.4, 0.05]} />
                <meshStandardMaterial color="#BBF7D0" />
              </mesh>
              <mesh position={[-0.6, 0.2, 0.6]}>
                <boxGeometry args={[0.05, 0.4, 0.05]} />
                <meshStandardMaterial color="#BBF7D0" />
              </mesh>
              <mesh position={[0.6, 0.2, 0.6]}>
                <boxGeometry args={[0.05, 0.4, 0.05]} />
                <meshStandardMaterial color="#BBF7D0" />
              </mesh>
              {/* Wooden billboard placard "PROPOSED SITE" */}
              <group position={[0, 0.3, 0.3]} rotation={[0.05, 0, 0]}>
                <mesh position={[0, 0.2, 0]}>
                  <boxGeometry args={[0.6, 0.26, 0.02]} />
                  <meshStandardMaterial color="#854D0E" />
                </mesh>
                <mesh position={[-0.2, 0.0, 0]}>
                  <cylinderGeometry args={[0.02, 0.02, 0.4]} />
                  <meshStandardMaterial color="#54360F" />
                </mesh>
                <mesh position={[0.2, 0.0, 0]}>
                  <cylinderGeometry args={[0.02, 0.02, 0.4]} />
                  <meshStandardMaterial color="#54360F" />
                </mesh>
              </group>
            </group>
          ) : (
            // Grand Kingston Yard Domino and Dance Center Pavilion
            <group position={[0, 0, 0]}>
              {/* Heavy block foundation */}
              <mesh position={[0, 0.07, 0]}>
                <boxGeometry args={[1.6, 0.15, 1.6]} />
                <meshStandardMaterial color="#475569" roughness={0.6} />
              </mesh>
              {/* Strong emerald columns supporting standard open canopy */}
              <mesh position={[-0.7, 0.5, -0.7]}>
                <cylinderGeometry args={[0.06, 0.06, 0.8]} />
                <meshStandardMaterial color="#14532D" />
              </mesh>
              <mesh position={[0.7, 0.5, -0.7]}>
                <cylinderGeometry args={[0.06, 0.06, 0.8]} />
                <meshStandardMaterial color="#14532D" />
              </mesh>
              <mesh position={[-0.7, 0.5, 0.7]}>
                <cylinderGeometry args={[0.06, 0.06, 0.8]} />
                <meshStandardMaterial color="#14532D" />
              </mesh>
              <mesh position={[0.7, 0.5, 0.7]}>
                <cylinderGeometry args={[0.06, 0.06, 0.8]} />
                <meshStandardMaterial color="#14532D" />
              </mesh>
              
              {/* Half walls around back */}
              <mesh position={[0, 0.3, -0.7]}>
                <boxGeometry args={[1.4, 0.4, 0.06]} />
                <meshStandardMaterial color="#D97706" />
              </mesh>
              
              {/* Golden Sun Roof Shield */}
              <mesh position={[0, 1.0, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[1.25, 0.6, 4]} />
                <meshStandardMaterial color="#EAB308" roughness={0.3} />
              </mesh>
              
              {/* Inside detail: Central standard square wooden domino table */}
              <group position={[0, 0.12, 0]}>
                <mesh position={[0, 0.18, 0]}>
                  <boxGeometry args={[0.5, 0.04, 0.5]} />
                  <meshStandardMaterial color="#78350F" />
                </mesh>
                <mesh position={[0, 0.08, 0]}>
                  <cylinderGeometry args={[0.05, 0.05, 0.16]} />
                  <meshStandardMaterial color="#3E2723" />
                </mesh>
                
                {/* Extremely tiny white domino tile boxes on the table! */}
                <mesh position={[0.08, 0.21, 0.06]} rotation={[0, 0.2, 0]}>
                  <boxGeometry args={[0.04, 0.015, 0.08]} />
                  <meshStandardMaterial color="#FFF" />
                </mesh>
                <mesh position={[-0.08, 0.21, -0.04]} rotation={[0, -0.5, 0]}>
                  <boxGeometry args={[0.04, 0.015, 0.08]} />
                  <meshStandardMaterial color="#FFF" />
                </mesh>
              </group>
            </group>
          )}
        </group>
      )}

      {/* ==================== WATER SUPPLY HARVESTER NODE ==================== */}
      {type === 'water' && (
        <group>
          {status === 'locked' ? (
            // A closed off fenced area representing unbuilt water system
            <group position={[0, 0, 0]}>
              {/* Sand parcel */}
              <mesh position={[0, 0.01, 0]}>
                <boxGeometry args={[1.4, 0.02, 1.4]} />
                <meshStandardMaterial color="#1c1917" />
              </mesh>
              {/* Warning signs or dead bush */}
              <mesh position={[0, 0.12, 0]} scale={[0.15, 0.2, 0.15]}>
                <sphereGeometry args={[1, 4, 4]} />
                <meshStandardMaterial color="#292524" />
              </mesh>
              {/* Simple yellow barricade block */}
              <mesh position={[0, 0.1, 0.5]}>
                <boxGeometry args={[1.1, 0.15, 0.06]} />
                <meshStandardMaterial color="#DC2626" />
              </mesh>
            </group>
          ) : (
            // Upgraded water collection system
            <group position={[0, 0, 0]}>
              {/* Stone concrete paving base */}
              <mesh position={[0, 0.06, 0]}>
                <boxGeometry args={[1.5, 0.12, 1.5]} />
                <meshStandardMaterial color="#64748B" roughness={0.7} />
              </mesh>
              {/* Huge industrial black rainwater tank */}
              <mesh position={[-0.32, 0.58, -0.2]} rotation={[0, 0, 0]}>
                <cylinderGeometry args={[0.34, 0.34, 0.9, 10]} />
                <meshStandardMaterial color="#1E293B" roughness={0.3} metalness={0.7} />
              </mesh>
              {/* Ridges on the cylinder tank */}
              <mesh position={[-0.32, 0.8, -0.2]}>
                <torusGeometry args={[0.345, 0.015, 5, 12]} />
                <meshStandardMaterial color="#0F172A" />
              </mesh>
              <mesh position={[-0.32, 0.58, -0.2]}>
                <torusGeometry args={[0.345, 0.015, 5, 12]} />
                <meshStandardMaterial color="#0F172A" />
              </mesh>
              <mesh position={[-0.32, 0.36, -0.2]}>
                <torusGeometry args={[0.345, 0.015, 5, 12]} />
                <meshStandardMaterial color="#0F172A" />
              </mesh>

              {/* Three blue water drums capturing rainwater */}
              <group position={[0.42, 0.35, 0.3]}>
                <mesh position={[0, 0, 0]}>
                  <cylinderGeometry args={[0.18, 0.18, 0.44, 8]} />
                  <meshStandardMaterial color="#1D4ED8" roughness={0.2} metalness={0.5} />
                </mesh>
                <mesh position={[-0.24, 0, -0.3]}>
                  <cylinderGeometry args={[0.18, 0.18, 0.44, 8]} />
                  <meshStandardMaterial color="#1D4ED8" roughness={0.2} metalness={0.5} />
                </mesh>
              </group>

              {/* Metal pipe connection link */}
              <mesh position={[-0.05, 0.5, 0.1]} rotation={[0, 0.7, Math.PI / 2]}>
                <cylinderGeometry args={[0.02, 0.02, 0.5]} />
                <meshStandardMaterial color="#94A3B8" metalness={0.9} />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* ==================== YARD HEALTH DISPENSARY CLINIC NODE ==================== */}
      {type === 'clinic' && (
        <group>
          {status === 'locked' ? (
            // A closed off medical site placard
            <group position={[0, 0, 0]}>
              {/* Dark gravel patch */}
              <mesh position={[0, 0.01, 0]}>
                <boxGeometry args={[1.4, 0.02, 1.4]} />
                <meshStandardMaterial color="#292524" />
              </mesh>
              {/* Construction warning barrier */}
              <mesh position={[0, 0.12, 0.4]}>
                <boxGeometry args={[1.0, 0.2, 0.05]} />
                <meshStandardMaterial color="#EAB308" />
              </mesh>
              {/* Crisscross stripes on warning board */}
              <mesh position={[0, 0.12, 0.41]} rotation={[0, 0, 0.5]}>
                <boxGeometry args={[1.1, 0.03, 0.04]} />
                <meshStandardMaterial color="#000" />
              </mesh>
            </group>
          ) : (
            // Completed Health Dispensary Clinic
            <group position={[0, 0, 0]}>
              {/* Clean clinical concrete deck */}
              <mesh position={[0, 0.07, 0]}>
                <boxGeometry args={[1.6, 0.14, 1.6]} />
                <meshStandardMaterial color="#F1F5F9" roughness={0.5} />
              </mesh>
              {/* Off-white and sky-blue clinic walls */}
              <mesh position={[0, 0.58, 0]}>
                <boxGeometry args={[1.2, 0.88, 1.2]} />
                <meshStandardMaterial color="#F8FAFC" roughness={0.3} />
              </mesh>
              {/* Clinical blue wrap-around roof edge */}
              <mesh position={[0, 1.05, 0]}>
                <boxGeometry args={[1.28, 0.1, 1.28]} />
                <meshStandardMaterial color="#0284C7" roughness={0.4} />
              </mesh>
              {/* Big Red Cross sign on front wall */}
              <group position={[0, 0.72, 0.61]}>
                {/* Horizontal bar */}
                <mesh>
                  <boxGeometry args={[0.3, 0.08, 0.02]} />
                  <meshStandardMaterial color="#DC2626" roughness={0.5} />
                </mesh>
                {/* Vertical bar */}
                <mesh>
                  <boxGeometry args={[0.08, 0.3, 0.02]} />
                  <meshStandardMaterial color="#DC2626" roughness={0.5} />
                </mesh>
              </group>
              {/* Double glass doors */}
              <mesh position={[0.26, 0.32, 0.61]}>
                <boxGeometry args={[0.2, 0.46, 0.02]} />
                <meshStandardMaterial color="#BAE6FD" metalness={0.9} transparent opacity={0.6} />
              </mesh>
              <mesh position={[-0.26, 0.32, 0.61]}>
                <boxGeometry args={[0.2, 0.46, 0.02]} />
                <meshStandardMaterial color="#BAE6FD" metalness={0.9} transparent opacity={0.6} />
              </mesh>
            </group>
          )}
        </group>
      )}

    </group>
  );
};
