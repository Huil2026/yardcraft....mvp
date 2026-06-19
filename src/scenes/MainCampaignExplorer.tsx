import React, { useState, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '../stores/useGameStore';
import { ThreeDDistrictWorld } from './ThreeDDistrictWorld';
import { PlayerCharacter } from './PlayerCharacter';
import { YardNode, MaterialType, Person } from '../types';
import { 
  Hammer, 
  Coins, 
  Sparkles, 
  Compass, 
  Dribbble, 
  TrendingUp, 
  ShoppingBag, 
  Crown, 
  Volume2, 
  BookOpen, 
  Shuffle, 
  UserPlus2, 
  Lightbulb,
  Smartphone
} from 'lucide-react';

// Bounding Box layout structure for solid collision boxes
interface BoundingBox {
  id: string;
  name: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

// Solid structures on map to prevent clipping
const OBSTACLE_BOUNDS: BoundingBox[] = [
  { id: 'ivy', name: "Miss Ivy's Cottage", minX: -12.5, maxX: -7.5, minZ: -18.5, maxZ: -13.5 },
  { id: 'pearl', name: "Granny Pearl's House", minX: 8.8, maxX: 13.2, minZ: -13.2, maxZ: -8.8 },
  { id: 'ras', name: "Uncle Ras' Cottage", minX: -15.5, maxX: -10.5, minZ: 8.8, maxZ: 13.2 },
  { id: 'buju', name: "Cousin Buju's Cottage", minX: 12.0, maxX: 16.0, minZ: 12.0, maxZ: 16.0 },
  { id: 'rita', name: "Sister Rita's Board House", minX: -17.2, maxX: -12.8, minZ: -4.2, maxZ: 0.2 },
  { id: 'jerk', name: "Jerk Grill", minX: -8.2, maxX: -3.8, minZ: 2.8, maxZ: 6.2 },
  { id: 'shop', name: "Chiney Store", minX: 5.2, maxX: 9.8, minZ: 1.2, maxZ: 5.8 },
  { id: 'water', name: "Water Tank Lot", minX: 12.0, maxX: 16.0, minZ: -4.0, maxZ: 0.0 },
  { id: 'clinic', name: "Dispensary Clinic", minX: 12.0, maxX: 16.0, minZ: 6.5, maxZ: 10.5 },
  { id: 'center', name: "Domino Pavillion", minX: -3.8, maxX: 3.8, minZ: -25.0, maxZ: -19.0 },
];

interface CollectibleNode {
  id: string;
  type: MaterialType;
  name: string;
  position: [number, number, number];
  color: string;
  icon: string;
}

// Interactive NPCs
interface NPCState {
  id: string;
  name: string;
  avatar: string;
  role: string;
  quote: string;
  position: [number, number, number];
  color: string;
  hatStyle: 'crown' | 'tam' | 'hardhat' | 'straw';
  shirtColor: 'orange' | 'emerald' | 'blue' | 'pink';
}

export const MainCampaignExplorer: React.FC = () => {
  const {
    yardNodes,
    activeMissionId,
    missions,
    coins,
    materials,
    startRepair,
    tickRepair,
    repairingNodeId,
    repairProgress,
    people,
    improveNPCHappiness,
    triggerNotification
  } = useGameStore();

  const activeMission = missions.find(m => m.id === activeMissionId);

  // Yard King Voxel Wardrobe personalization states
  const [hatStyle, setHatStyle] = useState<'crown' | 'tam' | 'hardhat' | 'straw'>('crown');
  const [shirtColor, setShirtColor] = useState<'orange' | 'emerald' | 'blue' | 'pink'>('orange');

  // Player moving coordinates refs
  const playerRef = useRef<THREE.Group>(null);
  const playerPos = useRef<THREE.Vector3>(new THREE.Vector3(0, 0.01, 0));
  const controlsRef = useRef<any>(null);

  // Camera collision refs and states
  const desiredDistanceRef = useRef<number>(6.0);
  const wasCollidingRef = useRef<boolean>(false);

  // Selected camera mode state (defaulting to third-person follow)
  const [cameraMode, setCameraMode] = useState<'third-person' | 'isometric' | 'free'>(() => {
    const saved = localStorage.getItem('yardcraft_camera_mode');
    return (saved as 'third-person' | 'isometric' | 'free') || 'third-person';
  });

  // Track position and target coordinate offsets during camera view switches
  const transitionRef = useRef<{
    active: boolean;
    progress: number;
    startPos: THREE.Vector3;
    startTarget: THREE.Vector3;
    lastMode: 'third-person' | 'isometric' | 'free';
  }>({
    active: false,
    progress: 0,
    startPos: new THREE.Vector3(),
    startTarget: new THREE.Vector3(),
    lastMode: 'third-person'
  });

  // Persist camera mode preference across sessions
  useEffect(() => {
    localStorage.setItem('yardcraft_camera_mode', cameraMode);
  }, [cameraMode]);

  // Handle switching camera modes with gorgeous mathematical lerp interpolations
  const selectCameraMode = (mode: 'third-person' | 'isometric' | 'free') => {
    if (mode === cameraMode) return;

    const controls = controlsRef.current;
    if (controls) {
      transitionRef.current.active = true;
      transitionRef.current.progress = 0;
      transitionRef.current.startPos.copy(controls.object.position);
      transitionRef.current.startTarget.copy(controls.target);
      transitionRef.current.lastMode = cameraMode;
    }

    setCameraMode(mode);
    triggerNotification(`Switched camera to ${mode.toUpperCase()} mode!`, 'info');
  };

  // Kicking Football physics refs
  const ballMeshRef = useRef<THREE.Mesh | null>(null);
  const ballVelocityRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));

  // Visual Cinematic Cutscene states
  const [cutsceneActive, setCutsceneActive] = useState(false);
  const [cutsceneProgress, setCutsceneProgress] = useState(0);
  const [cutsceneTargetNodeName, setCutsceneTargetNodeName] = useState('');
  const cutsceneNodeRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));

  // Controls states
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const [isSprinting, setIsSprinting] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const [currentSpeed, setCurrentSpeed] = useState(0);

  // Touch analog Virtual Joystick for mobile users
  const [joystickActive, setJoystickActive] = useState(false);
  const [joystickStart, setJoystickStart] = useState({ x: 0, y: 0 });
  const [joystickDelta, setJoystickDelta] = useState({ x: 0, y: 0 });

  // Floating collectible material nodes state
  const [collectibles, setCollectibles] = useState<CollectibleNode[]>([
    { id: 'col_lumber_1', type: 'lumber', name: 'Cedar Logs', position: [-9, 0.2, -8], color: '#78350F', icon: '🪵' },
    { id: 'col_lumber_2', type: 'lumber', name: 'Fallen Mahogany', position: [4, 0.2, 12], color: '#78350F', icon: '🪵' },
    { id: 'col_zinc_1', type: 'zinc', name: 'Spare Zinc Sheets', position: [14, 0.2, -15], color: '#94A3B8', icon: '🪙' },
    { id: 'col_stone_1', type: 'stone', name: 'Washed Gravel', position: [-2, 0.2, 18], color: '#64748B', icon: '🪨' },
    { id: 'col_cement_1', type: 'cement', name: 'Cement Cargo Bag', position: [-19, 0.2, 3], color: '#CBD5E1', icon: '🪨' },
    { id: 'col_sand_1', type: 'sand', name: 'Dune Sand Pile', position: [-22, 0.2, -12], color: '#FCD34D', icon: '🏖️' },
    { id: 'col_block_1', type: 'concrete_blocks', name: 'Leftover Blocks', position: [11, 0.2, -22], color: '#94A3B8', icon: '🧱' },
    { id: 'col_nails_1', type: 'nails', name: 'Steel Nails Tub', position: [-3, 0.2, -15], color: '#94A3B8', icon: '🔩' },
    { id: 'col_drum_1', type: 'water_drum', name: 'Empty Blue Drum', position: [16, 0.2, 2], color: '#0284C7', icon: '🛢️' },
  ]);

  // NPCs positions and states list
  const [npcs, setNpcs] = useState<NPCState[]>([
    { id: 'npc_ivy', name: 'Miss Ivy', avatar: '👵🏾', role: 'Cabinet Elder', quote: 'Mawning child! Patch up our cottages so Jamaica skies stop dripping inside.', position: [-10, 0.05, -13], color: '#DB2777', hatStyle: 'straw', shirtColor: 'pink' },
    { id: 'npc_pearl', name: 'Granny Pearl', avatar: '👵🏼', role: 'Heritage Oralist', quote: 'One love! Walk carefully on the dirty roads, proper asphalt keeps our lungs clean.', position: [11, 0.05, -8.5], color: '#EAB308', hatStyle: 'straw', shirtColor: 'pink' },
    { id: 'npc_ras', name: 'Uncle Ras', avatar: '🧔🏾', role: 'Dreadlock Herbalist', quote: 'Blessed love. Clean organic water flows straight from natural tropical rain.', position: [-11, 0.05, 9.0], color: '#10B981', hatStyle: 'tam', shirtColor: 'emerald' },
    { id: 'npc_shervin', name: 'Captain Shervin', avatar: '👴🏾', role: 'Mason & Domino King', quote: 'A double-six slapping down on the domino board is the real sound of Kingston Yard!', position: [2, 0.05, -19.5], color: '#2563EB', hatStyle: 'hardhat', shirtColor: 'blue' },
    { id: 'npc_redds', name: 'Barbecuer Redds', avatar: '🧔🏼', role: 'Jerk Grill Master', quote: 'Jerk chicken is sizzling hot right here! Feed the construction crew.', position: [-3.5, 0.05, 4.5], color: '#EA580C', hatStyle: 'tam', shirtColor: 'orange' },
    { id: 'npc_chiney', name: 'Shopkeeper Chiney', avatar: '🧔🏻', role: 'Corner Store Operator', quote: 'Safe and sound. Corner shop is fully stocked with mangoes and cold sodas!', position: [5.8, 0.05, 3.5], color: '#2563EB', hatStyle: 'hardhat', shirtColor: 'blue' }
  ]);

  // Active Interactive Trigger prompts details
  const [activePrompt, setActivePrompt] = useState<{
    text: string;
    type: 'npc' | 'collectible' | 'upgrade' | 'football';
    targetId: string;
    extraData?: any;
  } | null>(null);

  // Active dialogue box overlay modal state
  const [activeDialogue, setActiveDialogue] = useState<{
    npcName: string;
    avatar: string;
    npcRole: string;
    sentence: string;
    npcId: string;
  } | null>(null);

  // Keyboard Event handles
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'shift', 'e'].includes(k)) {
        keysPressed.current[k] = true;
        
        // Quick trigger interaction when pressing 'e' or 'Enter'
        if (k === 'e') {
          triggerSelectedInteraction();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keysPressed.current[k] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [activePrompt, collectibles, npcs, activeMission]);

  // Trigger Interaction logic callback
  const triggerSelectedInteraction = () => {
    if (!activePrompt) return;

    if (activePrompt.type === 'collectible') {
      const colId = activePrompt.targetId;
      const targetCol = collectibles.find(c => c.id === colId);
      if (targetCol) {
        // Add materials directly to game store!
        const store = useGameStore.getState();
        const nextMaterials = { ...store.materials };
        nextMaterials[targetCol.type] = (nextMaterials[targetCol.type] || 0) + 15;
        
        useGameStore.setState({ materials: nextMaterials });
        triggerNotification(`Gathered +15 ${targetCol.name}! Added to Cargo Inventory.`, 'success');

        // Hide are remove target
        setCollectibles(prev => prev.filter(c => c.id !== colId));
        setActivePrompt(null);

        // Respawn item in 20 seconds
        setTimeout(() => {
          setCollectibles(prev => {
            if (prev.some(c => c.id === colId)) return prev;
            return [...prev, targetCol];
          });
        }, 22000);
      }
    }

    else if (activePrompt.type === 'npc') {
      const person = npcs.find(n => n.id === activePrompt.targetId);
      if (person) {
        setActiveDialogue({
          npcName: person.name,
          avatar: person.avatar,
          npcRole: person.role,
          sentence: person.quote,
          npcId: person.id
        });
      }
    }

    else if (activePrompt.type === 'upgrade') {
      const nodeId = activePrompt.targetId;
      const targetNode = yardNodes.find(n => n.id === nodeId);
      if (targetNode && activeMission) {
        // Verify requirements and kick off
        const success = startRepair(targetNode.id, activeMission.id);
        if (success) {
          // Trigger epic cutscene cinematic orbit pan!
          setCutsceneTargetNodeName(targetNode.name);
          setCutsceneProgress(0);
          cutsceneNodeRef.current.set(targetNode.position[0], targetNode.position[1], targetNode.position[2]);
          setCutsceneActive(true);
          setActivePrompt(null);
        }
      }
    }
  };

  // Handle building construction tick during cutscene
  useEffect(() => {
    if (cutsceneActive) {
      const interval = setInterval(() => {
        setCutsceneProgress(p => {
          const next = p + 4;
          tickRepair(4); // align with store construction count
          if (next >= 100) {
            clearInterval(interval);
            setTimeout(() => {
              setCutsceneActive(false);
              triggerNotification('Construction Complete! Respect to the crew! 🎖️', 'success');
            }, 800);
            return 100;
          }
          return next;
        });
      }, 120);

      return () => clearInterval(interval);
    }
  }, [cutsceneActive, tickRepair]);

  // Handle NPC dialog gift behavior
  const handleDialogueGift = (npcId: string) => {
    const store = useGameStore.getState();
    if (store.coins >= 150) {
      useGameStore.setState({ coins: store.coins - 150 });
      improveNPCHappiness(npcId === 'npc_ivy' ? 'p_ivy' : npcId === 'npc_pearl' ? 'p_pearl' : npcId === 'npc_ras' ? 'p_ras' : 'p_shervin', 25);
      triggerNotification('Support shared! Raised Elder relationship by +25%!', 'success');
      setActiveDialogue(null);
    } else {
      triggerNotification('Need $150 support coins in your bank first!', 'warning');
    }
  };

  // Loop checking distance triggers to throw popup prompt
  useEffect(() => {
    const interval = setInterval(() => {
      if (cutsceneActive || !playerPos.current) return;

      const pX = playerPos.current.x;
      const pZ = playerPos.current.z;

      // 1. Check Collectibles close distance
      let nearestCol: CollectibleNode | null = null;
      let minColDist = 2.4;
      collectibles.forEach((c) => {
        const dx = c.position[0] - pX;
        const dz = c.position[2] - pZ;
        const d = Math.sqrt(dx*dx + dz*dz);
        if (d < minColDist) {
          minColDist = d;
          nearestCol = c;
        }
      });

      if (nearestCol) {
        setActivePrompt({
          text: `Press E or TAP to gather [${(nearestCol as CollectibleNode).name}]`,
          type: 'collectible',
          targetId: (nearestCol as CollectibleNode).id
        });
        return;
      }

      // 2. Check NPCs distance speaking
      let nearestNpc: NPCState | null = null;
      let minNpcDist = 2.5;
      npcs.forEach((n) => {
        const dx = n.position[0] - pX;
        const dz = n.position[2] - pZ;
        const d = Math.sqrt(dx*dx + dz*dz);
        if (d < minNpcDist) {
          minNpcDist = d;
          nearestNpc = n;
        }
      });

      if (nearestNpc) {
        setActivePrompt({
          text: `Press E or TAP to chat with [${(nearestNpc as NPCState).name}]`,
          type: 'npc',
          targetId: (nearestNpc as NPCState).id
        });
        return;
      }

      // 3. Check Construction upgrade trigger zone
      if (activeMission) {
        const targetNode = yardNodes.find(n => n.id === activeMission.targetNodeId);
        if (targetNode && targetNode.status !== 'upgraded') {
          const dx = targetNode.position[0] - pX;
          const dz = targetNode.position[2] - pZ;
          const dist = Math.sqrt(dx*dx + dz*dz);
          
          if (dist < 3.2) {
            setActivePrompt({
              text: `Press E or TAP to Deliver & Pave/Build [${targetNode.name}]`,
              type: 'upgrade',
              targetId: targetNode.id
            });
            return;
          }
        }
      }

      // 4. Football Kick distance
      if (ballMeshRef.current) {
        const dx = ballMeshRef.current.position.x - pX;
        const dz = ballMeshRef.current.position.z - pZ;
        const d = Math.sqrt(dx*dx + dz*dz);
        if (d < 1.4) {
          setActivePrompt({
            text: `Run into the Football to kick and guide it! ⚽`,
            type: 'football',
            targetId: 'football'
          });
          return;
        }
      }

      // None close
      setActivePrompt(null);
    }, 150);

    return () => clearInterval(interval);
  }, [collectibles, npcs, activeMission, yardNodes, cutsceneActive]);

  // Touch screen Virtual analog handles
  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    setJoystickActive(true);
    setJoystickStart({ x: t.clientX, y: t.clientY });
    setJoystickDelta({ x: 0, y: 0 });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!joystickActive) return;
    const t = e.touches[0];
    const dx = t.clientX - joystickStart.x;
    const dy = t.clientY - joystickStart.y;
    
    // clamp joystick radius
    const dist = Math.sqrt(dx*dx + dy*dy);
    const maxRadius = 45;
    if (dist > maxRadius) {
      setJoystickDelta({
        x: (dx / dist) * maxRadius,
        y: (dy / dist) * maxRadius
      });
    } else {
      setJoystickDelta({ x: dx, y: dy });
    }
  };

  const handleTouchEnd = () => {
    setJoystickActive(false);
    setJoystickDelta({ x: 0, y: 0 });
  };

  // Helper inner component loop handles player movement and camera update
  function GameLoop() {
    useFrame((state, delta) => {
      // 1. CINEMATIC CUTSCENE CAMERA ORBIT TACTICS
      if (cutsceneActive) {
        // Pan and rotate slowly around target development node coordinates
        const center = cutsceneNodeRef.current;
        const rotTime = state.clock.getElapsedTime() * 1.5;
        const radius = 6.0;

        state.camera.position.x = center.x + Math.sin(rotTime) * radius;
        state.camera.position.z = center.z + Math.cos(rotTime) * radius;
        state.camera.position.y = center.y + 3.2;

        state.camera.lookAt(center.x, center.y + 0.8, center.z);
        
        if (controlsRef.current) {
          controlsRef.current.target.copy(center);
        }
        return;
      }

      // 2. THIRD PERSON INTERACTIVE SECTOR Traversal
      if (!playerRef.current) return;

      const keys = keysPressed.current;
      const sprint = keys['shift'] || isSprinting;
      
      // Determine movement directions from inputs
      let moveX = 0;
      let moveZ = 0;

      // Desktop checks
      if (keys['w'] || keys['arrowup']) moveZ = -1.0;
      if (keys['s'] || keys['arrowdown']) moveZ = 1.0;
      if (keys['a'] || keys['arrowleft']) moveX = -1.0;
      if (keys['d'] || keys['arrowright']) moveX = 1.0;

      // Mobile joystick override checks
      if (joystickActive) {
        // map pixels to -1 to 1 scales
        moveX = joystickDelta.x / 45;
        moveZ = joystickDelta.y / 45;
      }

      const inputLen = Math.sqrt(moveX * moveX + moveZ * moveZ);
      const isMovingThisFrame = inputLen > 0.05;

      // Extract looking vector coordinates to match direction
      const camDirForward = new THREE.Vector3();
      state.camera.getWorldDirection(camDirForward);
      camDirForward.y = 0; // lock vector planes
      camDirForward.normalize();

      const camDirRight = new THREE.Vector3();
      camDirRight.crossVectors(camDirForward, new THREE.Vector3(0, 1, 0)).normalize();

      // Calculated speed vector stride
      const moveVec = new THREE.Vector3(0, 0, 0);
      if (isMovingThisFrame) {
        moveVec.addScaledVector(camDirForward, -moveZ);
        moveVec.addScaledVector(camDirRight, moveX);
        moveVec.normalize();
        
        let scalarSpeed = sprint ? 0.15 : 0.082;
        moveVec.multiplyScalar(scalarSpeed);

        // Precheck prospective next coordinate positions
        const nextX = playerPos.current.x + moveVec.x;
        const nextZ = playerPos.current.z + moveVec.z;
        
        // Solid building bounds collision detection to halt clipping!
        let collisionDetected = false;
        for (const obs of OBSTACLE_BOUNDS) {
          if (nextX >= obs.minX && nextX <= obs.maxX && nextZ >= obs.minZ && nextZ <= obs.maxZ) {
            collisionDetected = true;
            break;
          }
        }

        // Map boundary limits
        if (Math.abs(nextX) > 34 || Math.abs(nextZ) > 34) {
          collisionDetected = true;
        }

        // Apply movement if no collision
        if (!collisionDetected) {
          playerPos.current.x = nextX;
          playerPos.current.z = nextZ;
        }

        // Angle rotation match yaw
        const playerYaw = Math.atan2(moveVec.x, moveVec.z);
        playerRef.current.rotation.y = playerYaw;
        
        // update speeds
        setCurrentSpeed(moveVec.length());
        setIsMoving(true);
      } else {
        setCurrentSpeed(0);
        setIsMoving(false);
      }

      // Smooth follow player coordinates
      playerRef.current.position.copy(playerPos.current);

      // Update global play position for maps
      useGameStore.getState().setPlayerPosition(playerPos.current.x, playerPos.current.z);

      // 3. COLLISION IMPART FOR FOOTBALL SLIDINGS
      if (ballMeshRef.current && ballVelocityRef.current) {
        const ballDist = playerPos.current.distanceTo(ballMeshRef.current.position);
        if (ballDist < 0.65) {
          // Impart velocity vector based on walking directional push!
          const forceDir = ballMeshRef.current.position.clone().sub(playerPos.current).setY(0).normalize();
          const kickStrength = isMovingThisFrame ? (sprint ? 0.35 : 0.18) : 0.08;
          ballVelocityRef.current.copy(forceDir).multiplyScalar(kickStrength);
        }
      }

      const controls = controlsRef.current;
      if (!controls) return;

      // 4. MAIN CAMERA MODES AND TRANSITIONS CONTROLLER ENGINE
      const playerFollowFocus = new THREE.Vector3(
        playerPos.current.x,
        playerPos.current.y + 0.6,
        playerPos.current.z
      );

      let desiredTarget = new THREE.Vector3();
      let desiredCameraPos = new THREE.Vector3();

      if (cameraMode === 'third-person') {
        desiredTarget.copy(playerFollowFocus);
        // Default relative back-diagonal view offset for third person [0, 3.8, 5.5]
        desiredCameraPos.copy(playerFollowFocus).add(new THREE.Vector3(0, 3.8, 5.5));
      } else if (cameraMode === 'isometric') {
        desiredTarget.copy(playerFollowFocus);
        // Standard high slant isometric overview planning offset [8, 9, 8]
        desiredCameraPos.copy(playerFollowFocus).add(new THREE.Vector3(8.0, 9.0, 8.0));
      } else if (cameraMode === 'free') {
        desiredTarget.copy(controls.target);
        desiredCameraPos.copy(state.camera.position);
      }

      const trans = transitionRef.current;
      if (trans.active) {
        trans.progress += delta * 2.8; // beautiful transition speed (~0.35s)
        if (trans.progress >= 1.0) {
          trans.progress = 1.0;
          trans.active = false;
        }

        // Smoothly interpolate camera target and position
        const currentTarget = new THREE.Vector3().lerpVectors(trans.startTarget, desiredTarget, trans.progress);
        controls.target.copy(currentTarget);

        if (cameraMode !== 'free') {
          const currentCamPos = new THREE.Vector3().lerpVectors(trans.startPos, desiredCameraPos, trans.progress);
          state.camera.position.copy(currentCamPos);
        }

        controls.update();
        return;
      }

      // Restore camera position to desired distance before updating OrbitControls if previously collided
      if (wasCollidingRef.current && cameraMode !== 'free') {
        const dDir = new THREE.Vector3().subVectors(state.camera.position, controls.target).normalize();
        state.camera.position.copy(controls.target).addScaledVector(dDir, desiredDistanceRef.current);
      }

      // Configure dynamic controls parameters
      if (cameraMode === 'free') {
        controls.enablePan = true;
      } else {
        controls.enablePan = false;
        // Smoothly glide controls focus target onto player
        controls.target.lerp(playerFollowFocus, 0.1);
      }

      // Let OrbitControls run its input updates (mouse wheel, drags)
      controls.update();

      // Record true un-collided distance mapped by controls zoom
      const trueDist = controls.target.distanceTo(state.camera.position);
      if (cameraMode !== 'free') {
        desiredDistanceRef.current = trueDist;
      }

      // Detect and resolve Camera Bounding Box collisions
      const targetPos = controls.target.clone();
      const prospectivePos = state.camera.position.clone();
      let safeDistance = trueDist;
      let collisionDetected = false;

      if (trueDist > 0.1 && cameraMode !== 'free') {
        const cDir = new THREE.Vector3().subVectors(prospectivePos, targetPos).normalize();
        const steps = 14;

        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          const samplePos = new THREE.Vector3().lerpVectors(targetPos, prospectivePos, t);
          
          let inside = false;
          for (const obs of OBSTACLE_BOUNDS) {
            const minY = 0.0;
            const maxY = 4.0; // Cottage average height boundary
            if (samplePos.x >= obs.minX && samplePos.x <= obs.maxX &&
                samplePos.z >= obs.minZ && samplePos.z <= obs.maxZ &&
                samplePos.y >= minY && samplePos.y <= maxY) {
              inside = true;
              break;
            }
          }

          if (inside) {
            const safeT = Math.max(0.18, (i - 1.25) / steps);
            safeDistance = trueDist * safeT;
            collisionDetected = true;
            break;
          }
        }
      }

      if (collisionDetected) {
        const cDir = new THREE.Vector3().subVectors(prospectivePos, targetPos).normalize();
        const safeCamPos = targetPos.clone().addScaledVector(cDir, safeDistance);
        state.camera.position.copy(safeCamPos);
        wasCollidingRef.current = true;
      } else {
        wasCollidingRef.current = false;
      }
    });

    return null;
  }

  return (
    <div className="w-full h-full relative flex flex-col lg:flex-row select-none bg-[#0D160E] overflow-hidden text-white font-sans">
      
      {/* 1. HUD DOCK HEADER INDICATORS */}
      <div className="absolute top-4 left-4 z-30 pointer-events-none flex flex-col gap-2">
        
        {/* Kingdom Level Badge */}
        <div className="bg-black/85 backdrop-blur-md px-3.5 py-2 rounded-xl border border-emerald-500/40 shadow-lg flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#E5AF19] text-black font-black flex items-center justify-center text-sm shadow-inner shadow-black/30">
            👑
          </div>
          <div>
            <div className="text-[9px] font-mono tracking-widest text-[#E5AF19] uppercase">DISTRICT ARCHITECT</div>
            <div className="text-xs font-bold text-white uppercase flex items-center gap-1">
              <span>YARD KING</span>
            </div>
          </div>
        </div>

        {/* Live Controller Help */}
        <div className="hidden lg:flex bg-black/80 p-2.5 rounded-lg border border-stone-800 text-[10px] font-mono text-stone-300 flex-col gap-0.5 max-w-[170px]">
          <span className="text-[#E5AF19] font-bold uppercase mb-0.5">CONTROLS:</span>
          <span>⌨️ WALK: W, A, S, D</span>
          <span>⚡ SPRINT: Shift</span>
          <span>🖱️ LOOK: Drag inside 3D</span>
          <span>⚽ KICK: Run into ball</span>
        </div>
      </div>

      {/* 2. MAIN 3D TRAVERSAL VIEW */}
      <div className="flex-1 min-h-[50vh] lg:h-full relative overflow-hidden bg-[#243525]">
        
        {/* Dynamic Sunrise Sky backdrop visualizer */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#1E2E20] via-[#0E150F] to-[#0A0D0A] pointer-events-none" />

        {/* canvas render container */}
        <Canvas
          shadows
          camera={{ position: [0, 5, 8], fov: 46 }}
          gl={{ antialias: true, logarithmicDepthBuffer: true }}
          id="simulation-canvas-explorer"
        >
          {/* Caribbean Warm Ambient morning lights */}
          <ambientLight intensity={1.8} color="#FEFFF2" />
          <directionalLight
            position={[10, 18, 5]}
            intensity={2.8}
            color="#FFEDCD"
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-camera-far={60}
            shadow-camera-left={-25}
            shadow-camera-right={25}
            shadow-camera-top={25}
            shadow-camera-bottom={-25}
          />
          <pointLight position={[-15, 6, 12]} intensity={0.5} color="#38bdf8" />

          {/* District Static and Dynamic meshes */}
          <ThreeDDistrictWorld 
            yardNodes={yardNodes} 
            ballRef={ballMeshRef}
            ballVelocity={ballVelocityRef}
          />

          {/* Floating glowing active collectibles representations */}
          {collectibles.map((col) => (
            <group key={col.id} position={col.position}>
              <mesh castShadow position={[0, 0.15, 0]}>
                <sphereGeometry args={[0.22, 6, 6]} />
                <meshStandardMaterial color={col.color} roughness={0.3} emissive={col.color} emissiveIntensity={0.6} />
              </mesh>
              {/* Glowing ring under it */}
              <mesh position={[0, -0.12, 0]} rotation={[-Math.PI/2, 0, 0]}>
                <ringGeometry args={[0.26, 0.32, 6]} />
                <meshBasicMaterial color={col.color} transparent opacity={0.6} />
              </mesh>
            </group>
          ))}

          {/* NPC characters render */}
          {npcs.map((npc) => (
            <group key={npc.id} position={npc.position} rotation={[0, 1.1, 0]}>
              <PlayerCharacter 
                hatStyle={npc.hatStyle} 
                shirtColor={npc.shirtColor} 
                isMoving={false} 
                isSprinting={false} 
                velocitySpeed={0} 
              />
              {/* Talking icon bubble above npc head */}
              <mesh position={[0, 1.4, 0]}>
                <boxGeometry args={[0.15, 0.15, 0.15]} />
                <meshStandardMaterial color="#E5AF19" emissive="#E5AF19" emissiveIntensity={0.4} />
              </mesh>
            </group>
          ))}

          {/* ACTIVE THIRD-PERSON PLAYER CHARACTER */}
          <group ref={playerRef}>
            <PlayerCharacter 
              hatStyle={hatStyle} 
              shirtColor={shirtColor} 
              isMoving={isMoving} 
              isSprinting={isSprinting} 
              velocitySpeed={currentSpeed} 
            />
          </group>

          {/* Target upgrade lot pointer indicator rings */}
          {activeMission && (
            (() => {
              const nd = yardNodes.find(n => n.id === activeMission.targetNodeId);
              if (nd && nd.status !== 'upgraded') {
                return (
                  <group position={[nd.position[0], 0.02, nd.position[2]]}>
                    {/* Glowing yellow footprint */}
                    <mesh rotation={[-Math.PI/2, 0, 0]}>
                      <ringGeometry args={[1.5, 1.6, 16]} />
                      <meshBasicMaterial color="#E5AF19" />
                    </mesh>
                    <mesh position={[0, 1.8, 0]}>
                      <octahedronGeometry args={[0.16]} />
                      <meshBasicMaterial color="#E5AF19" />
                    </mesh>
                  </group>
                );
              }
              return null;
            })()
          )}

          {/* High quality OrbitControls tracking target */}
          <OrbitControls 
            ref={controlsRef}
            makeDefault
            enablePan={false}
            dampingFactor={0.08}
            minDistance={2.5}
            maxDistance={12.0}
            maxPolarAngle={Math.PI / 2.15} // Safe level prevent looking undergrass
            minPolarAngle={0.1}
          />

          {/* Core movement and follow game loop logic */}
          <GameLoop />
        </Canvas>

        {/* 3. FLOATING COMPASS & CAMERA SYSTEM */}
        <div className="absolute top-4 right-4 z-20 pointer-events-auto text-right flex flex-col items-end gap-2 font-mono">
          <div className="bg-black/80 px-3 py-1 text-xs rounded border border-stone-800 text-stone-300 pointer-events-none">
            🧭 DISTRICT VIEW GRID: ONLINE [-30, +30]
          </div>

          {/* Elegant Camera View mode selections controller */}
          <div className="bg-black/85 backdrop-blur-md p-1.5 rounded-xl border border-emerald-500/30 flex flex-col gap-1 items-end shadow-2xl max-w-[190px]">
            <div className="text-[9px] font-bold text-[#E5AF19] uppercase tracking-wider px-1.5 pt-0.5">
              📹 Camera View
            </div>
            <div className="flex bg-stone-900 p-0.5 rounded-lg border border-stone-800">
              <button
                onClick={() => selectCameraMode('third-person')}
                className={`px-2.5 py-1 rounded text-[9px] uppercase font-bold transition-all cursor-pointer ${
                  cameraMode === 'third-person'
                    ? 'bg-[#E5AF19] text-black font-extrabold shadow-sm'
                    : 'text-stone-400 hover:text-white'
                }`}
                title="Third-Person Follow View"
              >
                3RD
              </button>
              <button
                onClick={() => selectCameraMode('isometric')}
                className={`px-2.5 py-1 rounded text-[9px] uppercase font-bold transition-all cursor-pointer ${
                  cameraMode === 'isometric'
                    ? 'bg-[#E5AF19] text-black font-extrabold shadow-sm'
                    : 'text-stone-400 hover:text-white'
                }`}
                title="Isometric Planning View"
              >
                ISO
              </button>
              <button
                onClick={() => selectCameraMode('free')}
                className={`px-2.5 py-1 rounded text-[9px] uppercase font-bold transition-all cursor-pointer ${
                  cameraMode === 'free'
                    ? 'bg-[#E5AF19] text-black font-extrabold shadow-sm'
                    : 'text-stone-400 hover:text-white'
                }`}
                title="Free Flight Sandbox View"
              >
                FREE
              </button>
            </div>
          </div>

          {activeMission && (
            <div className="bg-[#E5AF19] text-black px-2.5 py-0.5 text-[10px] font-black rounded uppercase flex items-center gap-1 shadow-md pointer-events-none">
              <Compass className="w-3.5 h-3.5 animate-spin-slow" />
              <span>Compass target: {yardNodes.find(n => n.id === activeMission.targetNodeId)?.name}</span>
            </div>
          )}
        </div>

        {/* 4. ACTIVE TARGET INTERACTIVE POPUP PROMPT BAR */}
        {activePrompt && (
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-30 w-[90%] max-w-sm pointer-events-auto">
            <button
              onClick={triggerSelectedInteraction}
              className="w-full bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 p-3.5 rounded-2xl border-2 border-white shadow-2xl text-black font-black uppercase text-xs tracking-wider flex items-center justify-center gap-2 animate-bounce cursor-pointer active:scale-95 transition-transform"
            >
              <Sparkles className="w-5 h-5 animate-pulse" />
              <span>{activePrompt.text}</span>
            </button>
          </div>
        )}

        {/* 5. PORTABLE ON-SCREEN JOYSTICK FOR MOBILE USERS */}
        <div className="absolute bottom-6 left-6 z-30 lg:hidden block">
          <div 
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="w-24 h-24 rounded-full bg-black/55 backdrop-blur-md border border-stone-700 relative flex items-center justify-center select-none cursor-pointer"
          >
            <div className="text-[8px] font-mono uppercase text-stone-500 absolute top-2">ANALOG JOY</div>
            {/* Knob thumb */}
            <div 
              className="w-9 h-9 rounded-full bg-[#E5AF19] border border-white flex items-center justify-center shadow-lg transition-transform"
              style={{
                transform: `translate(${joystickDelta.x}px, ${joystickDelta.y}px)`
              }}
            >
              <Smartphone className="w-4 h-4 text-black" />
            </div>
          </div>
        </div>

        {/* Quick run toggle for mobile */}
        <div className="absolute bottom-6 right-6 z-30 lg:hidden block">
          <button
            onClick={() => setIsSprinting(s => !s)}
            className={`w-14 h-14 rounded-full text-black font-extrabold flex flex-col items-center justify-center text-[10px] shadow-xl border-2 border-white ${
              isSprinting ? 'bg-red-500 text-white' : 'bg-[#E5AF19]'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>{isSprinting ? 'RUNNING' : 'WALK'}</span>
          </button>
        </div>

        {/* 6. CINEMATIC CUTSCENE SCREEN BLOCKER */}
        {cutsceneActive && (
          <div className="absolute inset-0 bg-[#0E1B10]/70 backdrop-blur-[2px] flex flex-col items-center justify-center z-40 p-4">
            <div className="bg-[#142316] border-4 border-[#E5AF19] max-w-sm w-full p-6 rounded-2xl shadow-2xl text-center space-y-4">
              <div className="relative">
                <div className="mx-auto w-16 h-16 bg-black/40 rounded-full flex items-center justify-center animate-spin">
                  <Hammer className="w-8 h-8 text-[#E5AF19]" />
                </div>
              </div>

              <div>
                <h3 className="text-lg font-black font-mono text-white tracking-wide uppercase">CONSTRUCTION ACTIVE</h3>
                <p className="text-xs text-stone-300 font-mono mt-1">
                  Upgrading {cutsceneTargetNodeName}...
                </p>
              </div>

              {/* Progress gauge bar */}
              <div className="space-y-1">
                <div className="w-full bg-black/50 h-5 rounded-full overflow-hidden border border-[#E5AF19]/35 relative">
                  <div 
                    className="bg-[#E5AF19] h-full transition-all duration-150"
                    style={{ width: `${cutsceneProgress}%` }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-[10px] font-mono font-bold text-white drop-shadow-md">
                    {cutsceneProgress}% READY
                  </span>
                </div>
                <span className="text-[9px] text-[#E5AF19] font-bold font-mono tracking-widest animate-pulse">
                  CONSTRUCTION CREW WORKING!
                </span>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* 3. SIDE SIDEBAR DRAWER: MISSION STATUS & KING WARDROBE (2D PANEL) */}
      <div className="w-full lg:w-80 shrink-0 bg-[#142217] border-t-2 lg:border-t-0 lg:border-l-2 border-[#1E3F21] p-4 flex flex-col justify-between h-[50vh] lg:h-full overflow-y-auto">
        
        <div className="space-y-4">
          
          {/* Active Mission HUD Widget overlay */}
          <div className="bg-black/40 p-3 rounded-xl border border-stone-850 space-y-2">
            <div className="text-[10px] uppercase tracking-widest text-[#E5AF19] font-black flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-[#E5AF19] animate-pulse" />
              <span>CURRENT TRAversal GOAL:</span>
            </div>
            
            {activeMission ? (
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-white leading-tight uppercase font-mono">
                  {activeMission.title}
                </p>
                <p className="text-[10px] text-stone-300 font-mono leading-relaxed">
                  {activeMission.description}
                </p>
                <div className="p-1.5 bg-yellow-950/20 border border-yellow-800/35 rounded text-[9.5px] font-mono text-yellow-300">
                  📍 Walk over to <span className="font-extrabold">{yardNodes.find(n => n.id === activeMission.targetNodeId)?.name}</span> with required cargo supplies to build!
                </div>
              </div>
            ) : (
              <div className="text-stone-400 text-[10px] font-mono space-y-1">
                <span>No active mission chosen.</span>
                <p className="text-yellow-400">Exit and select a mission inside the "MISSIONS" list first!</p>
              </div>
            )}
          </div>

          {/* WARDROBE PERSONALIZATION COMPONENT (Satisfies customizable player block!) */}
          <div className="bg-black/30 p-3.5 rounded-xl border border-stone-800 space-y-3">
            <div className="text-xs font-black uppercase text-stone-200 tracking-wider flex items-center gap-1.5 border-b border-[#223E26] pb-1.5">
              <Crown className="w-4 h-4 text-[#E5AF19]" />
              <span>YARD KING WARDROBE</span>
            </div>

            {/* Hat Selection */}
            <div className="space-y-1">
              <span className="text-[9px] font-mono uppercase text-stone-400 tracking-widest">Select Royal Hat Style:</span>
              <div className="grid grid-cols-2 gap-1.5 text-xs font-mono">
                {(['crown', 'tam', 'hardhat', 'straw'] as const).map((style) => (
                  <button
                    key={style}
                    onClick={() => {
                      setHatStyle(style);
                      triggerNotification(`Equipped ${style.toUpperCase()} crown hat!`, 'info');
                    }}
                    className={`py-1 rounded text-[10px] uppercase font-bold border transition-colors ${
                      hatStyle === style 
                        ? 'bg-[#E5AF19] border-white text-black font-extrabold' 
                        : 'bg-black/45 hover:bg-stone-800 border-stone-750 text-stone-300'
                    }`}
                  >
                    {style === 'crown' ? '👑 Crown' : 
                     style === 'tam' ? '🟢 Tam Cap' : 
                     style === 'hardhat' ? '🟡 Hardhat' : '🪵 Straw Hat'}
                  </button>
                ))}
              </div>
            </div>

            {/* Shirt selection */}
            <div className="space-y-1">
              <span className="text-[9px] font-mono uppercase text-stone-400 tracking-widest">Select Shirt Color:</span>
              <div className="grid grid-cols-2 gap-1.5 text-xs font-mono">
                {(['orange', 'emerald', 'blue', 'pink'] as const).map((color) => (
                  <button
                    key={color}
                    onClick={() => {
                      setShirtColor(color);
                      triggerNotification(`Changed shirt color to ${color.toUpperCase()}!`, 'info');
                    }}
                    className={`py-1 rounded text-[10px] uppercase font-bold border transition-colors ${
                      shirtColor === color 
                        ? 'bg-[#E5AF19] border-white text-black font-extrabold' 
                        : 'bg-black/45 hover:bg-stone-800 border-stone-750 text-stone-300'
                    }`}
                  >
                    {color === 'orange' ? '🟠 Orange' : 
                     color === 'emerald' ? '🟢 Emerald' : 
                     color === 'blue' ? '🔵 Blue' : '🔴 Pink'}
                  </button>
                ))}
              </div>
            </div>

          </div>

        </div>

        {/* Inventory resources gauge bank balances */}
        <div className="pt-4 border-t border-[#223E26]/60 mt-4 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-mono text-stone-400">
            <span>COINS CARRIED:</span>
            <span className="text-[#E5AF19] font-extrabold flex items-center gap-1 text-sm bg-black/40 px-2.5 py-0.5 rounded">
              <Coins className="w-3.5 h-3.5 animate-pulse" />
              ${coins.toLocaleString()}
            </span>
          </div>
          
          <div className="flex justify-between items-center text-[10px] font-mono text-stone-400">
            <span>CARGO STATUS:</span>
            <span className="text-green-400 font-extrabold uppercase">ONLINE EXPLO</span>
          </div>

          <div className="text-[9.5px] text-stone-400 font-mono italic leading-relaxed text-center bg-black/20 p-2 rounded">
            "Scattered logs, stone gravel, and cement bags lie around the roads. Search nearby yards to salvage them!"
          </div>
        </div>

      </div>

      {/* DIALOGUE BUBBLE OVERLAY MODAL */}
      {activeDialogue && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className="bg-[#1A2F1C] border-2 border-[#E5AF19] max-w-md w-full p-6 rounded-2xl shadow-2xl relative space-y-4">
            
            <div className="flex gap-3.5 items-start">
              <div className="text-4xl bg-black/40 p-2 rounded-xl shrink-0 border border-[#E5AF19]/35">
                {activeDialogue.avatar}
              </div>
              <div>
                <h3 className="text-md font-black uppercase font-mono text-white tracking-wide">
                  {activeDialogue.npcName}
                </h3>
                <span className="text-[10px] uppercase tracking-widest text-[#E5AF19]/70 font-mono">
                  {activeDialogue.npcRole}
                </span>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-stone-200 italic font-mono bg-black/35 p-3 rounded-lg border border-stone-800">
              "{activeDialogue.sentence}"
            </p>

            {/* Actions list */}
            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => handleDialogueGift(activeDialogue.npcId)}
                className="w-full bg-[#E5AF19] hover:bg-yellow-400 py-2.5 rounded-xl text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer active:scale-95 transition-transform"
              >
                <Sparkles className="w-4 h-4" />
                <span>Support with Community gift ($150 Coins)</span>
              </button>

              <button
                onClick={() => setActiveDialogue(null)}
                className="w-full bg-stone-800 hover:bg-stone-700 py-2 rounded-xl text-stone-300 font-bold text-xs uppercase cursor-pointer"
              >
                ✕ Close Chat
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
