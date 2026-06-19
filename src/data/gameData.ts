import { MaterialInfo, YardNode, Mission, Person } from '../types';

export const MATERIALS_CATALOG: MaterialInfo[] = [
  {
    id: 'lumber',
    name: 'Lumber',
    description: 'Treated wood for building frames and structures.',
    icon: '🪵',
    costCoins: 15,
    category: 'materials',
  },
  {
    id: 'cement',
    name: 'Cement Bags',
    description: 'Used for making strong concrete and foundations.',
    icon: '🪨',
    costCoins: 25,
    category: 'materials',
  },
  {
    id: 'concrete_blocks',
    name: 'Concrete Blocks',
    description: 'Structural bricks to assemble rigid, long-lasting walls.',
    icon: '🧱',
    costCoins: 35,
    category: 'materials',
  },
  {
    id: 'zinc',
    name: 'Zinc Sheets',
    description: 'Traditional metal sheets for durable roofing and siding.',
    icon: '🪙',
    costCoins: 20,
    category: 'materials',
  },
  {
    id: 'sand',
    name: 'Sand',
    description: 'Essential aggregate mixed for mortar and concrete.',
    icon: '🏖️',
    costCoins: 8,
    category: 'resources',
  },
  {
    id: 'stone',
    name: 'Stone',
    description: 'Gravel and solid stones for foundations and road bases.',
    icon: '🪨',
    costCoins: 12,
    category: 'resources',
  },
  {
    id: 'nails',
    name: 'Nails',
    description: 'Small but critical steel nails for joining wooden structures.',
    icon: '🔩',
    costCoins: 5,
    category: 'tools',
  },
  {
    id: 'paint_bucket',
    name: 'Paint Bucket',
    description: 'Vibrant tropical paint for aesthetic exterior finishes.',
    icon: '🪣',
    costCoins: 18,
    category: 'tools',
  },
  {
    id: 'doors',
    name: 'Doors',
    description: 'Solid wooden frames for standard house access.',
    icon: '🚪',
    costCoins: 45,
    category: 'tools',
  },
  {
    id: 'windows',
    name: 'Windows',
    description: 'Ventilated windows for tropical breeze and visual lines.',
    icon: '🪟',
    costCoins: 40,
    category: 'tools',
  },
  {
    id: 'water_drum',
    name: 'Water Drum',
    description: 'Large blue drum to capture and feed clean community water.',
    icon: '🛢️',
    costCoins: 60,
    category: 'utilities',
  },
  {
    id: 'solar_panel',
    name: 'Solar Panel',
    description: 'Absorbs Caribbean sun rays to generate modern electricity.',
    icon: '☀️',
    costCoins: 150,
    category: 'utilities',
  },
  {
    id: 'electrical_kit',
    name: 'Electrical Kit',
    description: 'Cables, conduits, and switches for clinic and town hall grids.',
    icon: '🔌',
    costCoins: 80,
    category: 'utilities',
  },
  {
    id: 'water_tank',
    name: 'Water Tank',
    description: 'Industrial black drum for community rainwater harvesting.',
    icon: '💧',
    costCoins: 200,
    category: 'utilities',
  },
  {
    id: 'plywood',
    name: 'Plywood',
    description: 'Used for interior sheeting, ceilings, and rustic furniture.',
    icon: '📋',
    costCoins: 22,
    category: 'special',
  },
];

export const INITIAL_YARD_NODES: YardNode[] = [
  {
    id: 'node_road',
    type: 'road',
    name: 'Kingston Dirt Road',
    description: 'A dusty dirt pathway leading through the center of the village. Upgrades to high-speed paved road.',
    position: [0, 0, 0],
    status: 'dirt',
  },
  {
    id: 'node_house_ivy',
    type: 'house',
    name: "Miss Ivy's Cottage",
    description: "Miss Ivy's traditional cottage has a broken wood siding frame and a rusted roof dripping during the tropical downpours.",
    position: [-2.5, 0, -2.5],
    status: 'damaged',
    owner: 'Miss Ivy',
    rotation: 0,
  },
  {
    id: 'node_house_pearl',
    type: 'house',
    name: "Granny Pearl's House",
    description: "An older wooden Jamaican cottage that is still holding up but needs colorful paint to shine.",
    position: [2.5, 0, -2.5],
    status: 'basic',
    owner: 'Granny Pearl',
    rotation: 90,
  },
  {
    id: 'node_house_ras',
    type: 'house',
    name: "Uncle Ras' Farm Shack",
    description: "Uncle Ras' cozy farm shack decorated with natural plants and reggae motifs.",
    position: [-2.5, 0, 2.5],
    status: 'basic',
    owner: 'Uncle Ras',
    rotation: 180,
  },
  {
    id: 'node_community_center',
    type: 'community_center',
    name: 'Town Centre Domino Lot',
    description: 'An open empty patch of grass set aside for the ultimate Kingston Yard Town Hall domino shelter.',
    position: [0, 0, -2.5],
    status: 'empty',
  },
  {
    id: 'node_water',
    type: 'water',
    name: 'Rain Harvesting Lot',
    description: 'A designated dry grass zone. Complete "Water Supply" of Miss Ivy\'s advisory to construct deep holding tanks.',
    position: [2.5, 0, 2.5],
    status: 'locked',
  },
  {
    id: 'node_clinic',
    type: 'clinic',
    name: 'Yard Dispensary Lot',
    description: 'Locked space representing healthcare infrastructure. Needs the final unified community clinic blueprint.',
    position: [2.5, 0, 0],
    status: 'locked',
  }
];

export const INITIAL_MISSIONS: Mission[] = [
  {
    id: 'm_fix_road',
    title: 'Fix the Road',
    description: 'Kingston Yard requires a paved main road. Lay stones, cement, and sand to build a proper asphalt street.',
    status: 'active',
    cost: {
      stone: 40,
      cement: 25,
      sand: 50,
      lumber: 20
    },
    rewardCoins: 800,
    rewardHappiness: 15,
    targetNodeId: 'node_road',
    guideText: 'Select this quest and tap the "Kingston Dirt Road" in the center of the Yard view to asphalt-pave it!'
  },
  {
    id: 'm_better_homes',
    title: 'Better Homes',
    description: "Restore Miss Ivy's damaged cottage roof and replace dry ceiling boards so the rain does not drip inside.",
    status: 'locked',
    cost: {
      lumber: 50,
      zinc: 40,
      plywood: 30,
      nails: 80
    },
    rewardCoins: 1200,
    rewardHappiness: 25,
    targetNodeId: 'node_house_ivy',
    guideText: "Select this quest and click Miss Ivy's Damaged Cottage in the back-left corner to play the upgrade animation!"
  },
  {
    id: 'm_community_center',
    title: 'Build Community Center',
    description: 'Assemble a grand Caribbean Domino Shed and community center for meetings, dancing, and domino tournaments.',
    status: 'locked',
    cost: {
      concrete_blocks: 80,
      cement: 50,
      doors: 2,
      windows: 4,
      solar_panel: 10
    },
    rewardCoins: 2500,
    rewardHappiness: 30,
    targetNodeId: 'node_community_center',
    guideText: 'Activate this quest and select the empty "Town Centre Domino Lot" in the back-middle to manifest the grand pavilion!'
  },
  {
    id: 'm_water_supply',
    title: 'Water Supply',
    description: 'Deploy clean drinking facilities to alleviate local plumbing strain. Mount a black water tank and blue capture drums.',
    status: 'locked',
    cost: {
      water_drum: 15,
      water_tank: 5,
      plywood: 20,
      nails: 50
    },
    rewardCoins: 1800,
    rewardHappiness: 20,
    targetNodeId: 'node_water',
    guideText: 'Click the Rain Harvesting Lot on the right-hand corner to deploy durable storage systems.'
  },
  {
    id: 'm_health_clinic',
    title: 'Health Clinic',
    description: 'Unite healthcare! Place electrical kits, concrete blocks, doors, and fresh green paint to establish a wellness center.',
    status: 'locked',
    cost: {
      concrete_blocks: 120,
      electrical_kit: 10,
      doors: 4,
      paint_bucket: 15,
      windows: 6
    },
    rewardCoins: 4000,
    rewardHappiness: 40,
    targetNodeId: 'node_clinic',
    guideText: 'Complete the final puzzle by building the Health Clinic in the right-side lot for maximum island survival!'
  }
];

export const INITIAL_PEOPLE: Person[] = [
  {
    id: 'p_ivy',
    name: 'Miss Ivy',
    role: 'Dearest Resident Elder',
    quote: 'Ah child, my roof is leaking like a river when Jamaica skies cry. Can you fetch some Zinc sheets to patch it up?',
    avatar: '👵🏾',
    happiness: 45,
    associatedNodeId: 'node_house_ivy',
  },
  {
    id: 'p_pearl',
    name: 'Granny Pearl',
    role: 'Wise Storyteller',
    quote: 'Proper asphalt roads keep the dust from hitting my eyes. One love, one yard, one beautiful road first.',
    avatar: '👵🏼',
    happiness: 70,
    associatedNodeId: 'node_house_pearl',
  },
  {
    id: 'p_ras',
    name: 'Uncle Ras',
    role: 'Dreadlock Herbalist',
    quote: 'Water flows straight from natural rain. Let us capture the pure droplets through modern harvesting tanks.',
    avatar: '🧔🏾',
    associatedNodeId: 'node_house_ras',
    happiness: 65,
  },
  {
    id: 'p_shervin',
    name: 'Captain Shervin',
    role: 'Domino Champion & Mason',
    quote: 'The rhythm of Kingston is a double-six slapping down on the domino board! We need a community cover point.',
    avatar: '👴🏾',
    associatedNodeId: 'node_community_center',
    happiness: 55,
  }
];
