// 30 handcrafted, multi-area 2D action-adventure levels across 3 realms (10 per map).
// Tile legend:
//   '#' = Wall / Cliff / Ruin Pillar     '.' = Walkable Floor
//   '~' = River / Chasm (jump 1-tile!)   '=' = Solid Timber / Stone Bridge
//   'B' = Collapsing Bridge / Floor      ',' = Quicksand / Corrosive Mire
//   '?' = Cracked Secret Wall (E)        'P' = Pressure Plate for Push-Block
//   'L' = Climbable Vine Wall / Ladder   'S' = Stealth Foliage / Shadow Alcove
//   'T' = Hidden Pressure-Plate Trap     'X' = Chamber Exit Portal

export const LEVELS = [
  // =========================================================================
  // MAP 1: THE FORGOTTEN JUNGLE (Levels 1 – 10)
  // =========================================================================
  {
    id: 1,
    mapId: 1,
    title: 'Overgrown Trailhead',
    missionType: 'relic_hunt',
    environment: 'Sun-dappled emerald canyon split by a rushing stream, vine cliff, and mossy temple gate',
    mission: 'Your expedition raft shattered in the rapids. Sprint across the canyon, leap the narrow stream gap (Space), climb the vine terrace (L), claim the Brass Ruin Key, and unlock the Temple Gate.',
    objective: 'Leap the stream, grab the Brass Key, unlock the Temple Gate, open the Chest, and exit.',
    baseTime: 145,
    basePoints: 340,
    darkness: false,
    hints: [
      'Hold Shift to Sprint and press Space while moving to Jump across 1-tile water gaps (~).',
      'Climb the green vine ladder (L) on the west cliff to reach the Brass Ruin Key.',
      'Return east across the stream, unlock the Temple Gate (E), open the Golden Chest, and enter X.'
    ],
    reward: {
      id: 'item_jungle_trail_key',
      name: 'Jungle Trail Key',
      category: 'Key',
      description: 'Tarnished brass key recovered from the overgrown jungle trailhead.'
    },
    grid: [
      '########################',
      '#......~.......#......X#',
      '#.####.~..SSS..#..####.#',
      '#.#....=.......#.......#',
      '#.#....~..###..#####.###',
      '#L######..#............#',
      '#.........#..####..##..#',
      '#..SSS....~..#.........#',
      '#.........~..#...SSS...#',
      '####..#####..#.........#',
      '#............#.........#',
      '#.....####.............#',
      '#......................#',
      '########################'
    ],
    playerStart: { row: 12, col: 3 },
    coins: [
      { row: 1, col: 2 },
      { row: 7, col: 15 },
      { row: 10, col: 21 },
      { row: 3, col: 19 }
    ],
    herbs: [
      { row: 10, col: 2, heal: 25, easyOnly: true },
      { row: 8, col: 16, heal: 25 }
    ],
    keys: [{ id: 'k1_brass', row: 1, col: 1, name: 'Brass Ruin Key' }],
    doors: [{ id: 'd1', row: 4, col: 20, keyId: 'k1_brass', label: 'Temple Gate' }],
    chests: [{ id: 'c1', row: 3, col: 18, coins: 4, containsRelic: true }],
    traps: [
      { type: 'spikes', row: 10, col: 18, period: 2.8, hardOnly: true }
    ],
    enemies: [
      { type: 'patrol', row: 6, col: 18, waypoints: [{ row: 6, col: 17 }, { row: 6, col: 22 }], speed: 78 }
    ],
    unlockRule: { type: 'chests_all' }
  },

  {
    id: 2,
    mapId: 1,
    title: 'Whispering Waterfall',
    missionType: 'sanctum_trial',
    environment: 'Twin-tiered river gorge bridged by rotting planks and ancient floodgate shrines',
    mission: 'Cross the rushing gorge over fragile collapsing planks (B) to throw both Floodgate Levers, then recover the Riverbed Chest before escaping north.',
    objective: 'Sprint across collapsing bridges (B), flip both Floodgate Levers (E), open the Chest, and exit.',
    baseTime: 155,
    basePoints: 370,
    darkness: false,
    hints: [
      'Pale wooden planks (B) crack and fall shortly after you step on them—Sprint (Shift) or Jump (Space) cleanly across!',
      'West Floodgate Lever sits in the northwest terrace; East Lever guards the northeast cliff.',
      'Once both levers glow emerald, open the central chest and climb north to the Exit.'
    ],
    reward: {
      id: 'item_riverbed_coin',
      name: 'Riverbed Silver Coin',
      category: 'Coin',
      description: 'River-smoothed ancient silver coin stamped with twin waterfall crests.'
    },
    grid: [
      '########################',
      '#.........#X#..........#',
      '#..####...#.#...####...#',
      '#.........#.#..........#',
      '#.........L.L..........#',
      '~~~BB~~~~~~=~~~~~~BB~~~~',
      '#......................#',
      '#..####...###...####...#',
      '#..#...............#...#',
      '#..#..SSS.....SSS..#...#',
      '~~~==~~~~~~B~~~~~~==~~~~',
      '#......................#',
      '#......................#',
      '########################'
    ],
    playerStart: { row: 12, col: 11 },
    coins: [
      { row: 6, col: 2 },
      { row: 6, col: 21 },
      { row: 1, col: 5 },
      { row: 1, col: 18 }
    ],
    herbs: [
      { row: 8, col: 11, heal: 25, easyOnly: true },
      { row: 6, col: 12, heal: 25 }
    ],
    switches: [
      { id: 'sw2_a', row: 1, col: 1, label: 'West Floodgate Lever' },
      { id: 'sw2_b', row: 1, col: 22, label: 'East Floodgate Lever' }
    ],
    chests: [{ id: 'c2', row: 8, col: 11, coins: 3, containsRelic: true }],
    traps: [
      { type: 'spikes', row: 9, col: 6, period: 2.6 },
      { type: 'spikes', row: 9, col: 17, period: 2.6, hardOnly: true }
    ],
    enemies: [
      { type: 'patrol', row: 3, col: 5, waypoints: [{ row: 3, col: 2 }, { row: 3, col: 8 }], speed: 82 }
    ],
    unlockRule: { type: 'switches_and_chests' }
  },

  {
    id: 3,
    mapId: 1,
    title: 'Altar of Four Winds',
    missionType: 'sanctum_trial',
    environment: 'Sunken stepped jungle courtyard with four carved elemental pedestals and prowling sentinels',
    mission: 'Use stealth brush (S) to slip past patrolling Temple Scouts, read the Wind Tablet (E), and align all 4 Elemental Pedestals.',
    objective: 'Read the Wind Tablet, align all 4 Elemental Pedestals, and reach the North Exit.',
    baseTime: 165,
    basePoints: 400,
    darkness: false,
    hints: [
      'Stand inside thick green stealth brush (S) to stay hidden when guards patrol past.',
      'Read the Wind Tablet near the center: North = Jaguar, East = Serpent, South = Leaf, West = Flame.',
      'Jump over the hidden trap plates (T) or watch carefully as you move between wings.'
    ],
    reward: {
      id: 'item_serpent_seal',
      name: 'Serpent Crest Seal',
      category: 'Ancient Artifact',
      description: 'Carved serpentine stone disc warm with solar energy.'
    },
    grid: [
      '########################',
      '#..........X...........#',
      '#..####...###...####...#',
      '#..#...............#...#',
      '#..#..SSS.....SSS..#...#',
      '#......................#',
      '#.....####...####......#',
      '#.....#.........#......#',
      '#.....#.........#......#',
      '#..T..####...####..T...#',
      '#......................#',
      '#..SSS............SSS..#',
      '#......................#',
      '########################'
    ],
    playerStart: { row: 12, col: 11 },
    coins: [
      { row: 3, col: 11 },
      { row: 8, col: 2 },
      { row: 8, col: 21 },
      { row: 10, col: 11 }
    ],
    herbs: [
      { row: 12, col: 2, heal: 25, easyOnly: true },
      { row: 5, col: 11, heal: 25 }
    ],
    plaques: [
      {
        row: 8,
        col: 11,
        title: 'Wind Tablet',
        text: 'North = Jaguar, East = Serpent, South = Leaf, West = Flame.'
      }
    ],
    pedestals: [
      { id: 'ped_n', row: 3, col: 11, options: ['Jaguar', 'Serpent', 'Leaf', 'Flame'], target: 'Jaguar', label: 'North Pedestal' },
      { id: 'ped_e', row: 7, col: 21, options: ['Jaguar', 'Serpent', 'Leaf', 'Flame'], target: 'Serpent', label: 'East Pedestal' },
      { id: 'ped_s', row: 11, col: 11, options: ['Jaguar', 'Serpent', 'Leaf', 'Flame'], target: 'Leaf', label: 'South Pedestal' },
      { id: 'ped_w', row: 7, col: 2, options: ['Jaguar', 'Serpent', 'Leaf', 'Flame'], target: 'Flame', label: 'West Pedestal' }
    ],
    traps: [
      { type: 'spikes', row: 5, col: 5, period: 2.8, hardOnly: true },
      { type: 'spikes', row: 5, col: 18, period: 2.8, hardOnly: true }
    ],
    enemies: [
      { type: 'patrol', row: 5, col: 11, waypoints: [{ row: 5, col: 3 }, { row: 5, col: 20 }], speed: 86 },
      { type: 'patrol', row: 10, col: 11, waypoints: [{ row: 10, col: 4 }, { row: 10, col: 19 }], speed: 84, hardOnly: true }
    ],
    unlockRule: { type: 'pedestals_all' }
  },

  {
    id: 4,
    mapId: 1,
    title: 'Hollow Root Vault',
    missionType: 'stealth_heist',
    environment: 'Subterranean root cellar hiding a vine-choked secret passage and unstable rock ceiling',
    mission: 'Break open the cracked western wall (?) to enter a hidden chamber, claim the Silver Key, and slip past a Jungle Stalker to unlock the Cedar Gate.',
    objective: 'Break the cracked wall (?), take the Silver Key, unlock the Cedar Door, open the Chest, and exit.',
    baseTime: 165,
    basePoints: 430,
    darkness: false,
    hints: [
      'Inspect the Scout Note plaque, then break through the cracked masonry (?) on the west inner wall with E.',
      'Step carefully around falling rock shadows—wait for impact dust to clear before crossing.',
      'Hide in stealth brush (S) whenever the Jungle Stalker locks onto your trail.'
    ],
    reward: {
      id: 'item_rootbound_map',
      name: 'Rootbound Map Fragment',
      category: 'Secret Clue',
      description: 'Charred parchment revealing ancient cliffside trails through the canopy.'
    },
    grid: [
      '########################',
      '#......#...............#',
      '#......?..............X#',
      '#......#....#######.####',
      '#..L...#....#..........#',
      '#......#....#...SSS....#',
      '####..######....#......#',
      '#..........#....#..T...#',
      '#...SSS....~...........#',
      '#..........#....####...#',
      '#..........#...........#',
      '#....##........###.....#',
      '#......................#',
      '########################'
    ],
    playerStart: { row: 12, col: 4 },
    coins: [
      { row: 1, col: 1 },
      { row: 7, col: 21 },
      { row: 10, col: 15 },
      { row: 1, col: 18 }
    ],
    herbs: [
      { row: 10, col: 2, heal: 25, easyOnly: true },
      { row: 4, col: 15, heal: 25 }
    ],
    plaques: [
      {
        row: 10,
        col: 6,
        title: 'Scout Note',
        text: 'A hollow root chamber hides behind the cracked west masonry (?). Press E to break through.'
      }
    ],
    keys: [{ id: 'k4_silver', row: 2, col: 2, name: 'Silver Skeleton Key' }],
    doors: [{ id: 'd4', row: 3, col: 19, keyId: 'k4_silver', label: 'Cedar-Root Door' }],
    chests: [{ id: 'c4', row: 1, col: 16, coins: 4, containsRelic: true }],
    traps: [
      { type: 'spikes', row: 8, col: 14, period: 2.5 },
      { type: 'spikes', row: 2, col: 13, period: 2.4, hardOnly: true }
    ],
    fallingRocks: [
      { row: 7, col: 14, radius: 1.25, period: 3.8 }
    ],
    enemies: [
      { type: 'chaser', row: 6, col: 19, speed: 78, visionRadius: 190 }
    ],
    unlockRule: { type: 'chests_all' }
  },

  {
    id: 5,
    mapId: 1,
    title: 'Canopy Echoes',
    missionType: 'map_pieces',
    environment: 'Multi-level canopy stone terrace connected by vine cliffs, collapsing bridges, and 4 resonant drums',
    mission: 'Traverse four elevated canopy wings via vine walls (L) and collapsing walkways (B) to strike the 4 Resonance Drums in strict order (1 → 2 → 3 → 4).',
    objective: 'Strike the 4 Resonance Drums in exact order (1 → 2 → 3 → 4) while avoiding guards.',
    baseTime: 170,
    basePoints: 460,
    darkness: false,
    hints: [
      'Drum I is South-West, Drum II is North-East across the collapsing bridge, Drum III is South-East, Drum IV is North-West.',
      'Wrong order resets all drums—check the numbers engraved on each drum.',
      'Use vine walls (L) and stealth foliage (S) to break pursuit.'
    ],
    reward: {
      id: 'item_jade_flute',
      name: 'Resonant Jade Flute',
      category: 'Ancient Artifact',
      description: 'Polished green nephrite flute tuned to jungle temple harmonics.'
    },
    grid: [
      '##########################',
      '#..........~~~..........X#',
      '#..####....=B=.....####..#',
      '#..........~~~...........#',
      '#....L.............L.....#',
      '####...#####.#####...#####',
      '#...........~............#',
      '#...SSS.....B.....SSS....#',
      '#...........~............#',
      '#..####.....#.....####...#',
      '#...........#............#',
      '#..T........#.........T..#',
      '#........................#',
      '##########################'
    ],
    playerStart: { row: 12, col: 12 },
    coins: [
      { row: 6, col: 2 },
      { row: 6, col: 23 },
      { row: 1, col: 14 },
      { row: 10, col: 6 }
    ],
    herbs: [
      { row: 12, col: 2, heal: 25, easyOnly: true },
      { row: 7, col: 14, heal: 25 }
    ],
    switches: [
      { id: 'dr1', row: 10, col: 2, orderIndex: 1, label: 'Drum I' },
      { id: 'dr2', row: 1, col: 22, orderIndex: 2, label: 'Drum II' },
      { id: 'dr3', row: 10, col: 23, orderIndex: 3, label: 'Drum III' },
      { id: 'dr4', row: 1, col: 2, orderIndex: 4, label: 'Drum IV' }
    ],
    traps: [
      { type: 'spikes', row: 3, col: 15, period: 2.5 }
    ],
    enemies: [
      { type: 'patrol', row: 3, col: 5, waypoints: [{ row: 3, col: 2 }, { row: 3, col: 9 }], speed: 84 },
      { type: 'patrol', row: 8, col: 19, waypoints: [{ row: 8, col: 15 }, { row: 8, col: 23 }], speed: 86 },
      { type: 'chaser', row: 2, col: 18, speed: 78, hardOnly: true }
    ],
    unlockRule: { type: 'switches_order' }
  },

  {
    id: 6,
    mapId: 1,
    title: 'Totem Stepping Stones',
    missionType: 'sanctum_trial',
    environment: 'Flooded lagoon temple where heavy monoliths bridge pressure plates under dart turret fire',
    mission: 'Push both carved monolith blocks across the lagoon plaza onto their floor plates (P), dodge dart fire and collapsing planks, and reach the sunken portico.',
    objective: 'Push both Stone Blocks onto the Pressure Plates (P) and exit east.',
    baseTime: 175,
    basePoints: 490,
    darkness: false,
    hints: [
      'Walk steadily into a stone monolith (or press Space when not jumping) — wait, jump is Space; walk into blocks to slide them forward cleanly!',
      'West block slides straight north onto the west P; route the east block around the pillar onto the east P.',
      'Jump over dart fire or duck behind stone pillars between turret volleys.'
    ],
    reward: {
      id: 'item_monolith_coin',
      name: 'Monolith Gold Coin',
      category: 'Coin',
      description: 'Heavy stamped gold coin unearthed beneath the lagoon plinth.'
    },
    grid: [
      '##########################',
      '#.......................X#',
      '#..####...######...####.##',
      '#..#..P............P..#..#',
      '#..#..................#..#',
      '#.......~~~....~~~.......#',
      '#.......=B=....=B=.......#',
      '#.......~~~....~~~.......#',
      '#....................T...#',
      '#..SSS..............SSS..#',
      '#........................#',
      '#...####..........####...#',
      '#........................#',
      '##########################'
    ],
    playerStart: { row: 12, col: 12 },
    coins: [
      { row: 1, col: 4 },
      { row: 1, col: 19 },
      { row: 8, col: 12 }
    ],
    herbs: [
      { row: 10, col: 2, heal: 25, easyOnly: true },
      { row: 1, col: 12, heal: 25 }
    ],
    pushBlocks: [
      { id: 'blk1', row: 8, col: 6 },
      { id: 'blk2', row: 8, col: 19 }
    ],
    chests: [{ id: 'c6', row: 1, col: 2, coins: 3, containsRelic: true }],
    traps: [
      { type: 'spikes', row: 4, col: 12, period: 2.5 },
      { type: 'blade', row: 10, col: 6, endRow: 10, endCol: 19, speed: 95, hardOnly: true }
    ],
    enemies: [
      { type: 'turret', row: 8, col: 1, fireDir: 'E', firePeriod: 2.5 },
      { type: 'turret', row: 4, col: 24, fireDir: 'W', firePeriod: 2.7, hardOnly: true }
    ],
    unlockRule: { type: 'plates_all' }
  },

  {
    id: 7,
    mapId: 1,
    title: 'Vine-Shrouded Cartographer',
    missionType: 'map_pieces',
    environment: 'Ancient jungle observatory broken into four overgrown terraces with scattered Map Fragments',
    mission: 'Recover all 3 Ancient Map Fragments hidden across the four terraces and unlock the Sunvine Chest while sneaking past Jungle Stalkers.',
    objective: 'Collect all 3 Map Fragments, open the Sunvine Chest, and exit.',
    baseTime: 180,
    basePoints: 520,
    darkness: false,
    hints: [
      'Map Piece I rests in the northwest ruin, Piece II behind the southern vine cliff (L), Piece III across the northeast chasm (~).',
      'Duck into green stealth foliage (S) if a Jungle Stalker spots you!',
      'Press Space while moving to jump cleanly across 1-tile chasms (~).'
    ],
    reward: {
      id: 'item_sunvine_key',
      name: 'Sunvine Map Atlas',
      category: 'Secret Clue',
      description: 'Assembled jade-ink map chart marking the deep cave sanctum.'
    },
    grid: [
      '############################',
      '#.........~........#......X#',
      '#.####....~..####..#..###..#',
      '#.#.......~..#.....#.......#',
      '#.#..SSS..~..#..T..####.####',
      '#.#.......#..#.............#',
      '#L#####.###..#######...L...#',
      '#..........................#',
      '#..T....SSS........SSS.....#',
      '#..........................#',
      '#####..###....~~~.....######',
      '#........#....=B=.....#....#',
      '#........#....~~~..........#',
      '#..........................#',
      '############################'
    ],
    playerStart: { row: 13, col: 4 },
    coins: [
      { row: 1, col: 5 },
      { row: 7, col: 14 },
      { row: 11, col: 24 },
      { row: 3, col: 22 }
    ],
    herbs: [
      { row: 13, col: 24, heal: 25, easyOnly: true },
      { row: 5, col: 22, heal: 25 }
    ],
    relics: [
      { id: 'map7_1', row: 1, col: 1, name: 'Map Piece I (West)' },
      { id: 'map7_2', row: 11, col: 26, name: 'Map Piece II (South-East)' },
      { id: 'map7_3', row: 1, col: 15, name: 'Map Piece III (North)' }
    ],
    chests: [{ id: 'c7', row: 3, col: 25, coins: 4, containsRelic: true }],
    traps: [
      { type: 'spikes', row: 7, col: 10, period: 2.3 },
      { type: 'blade', row: 9, col: 4, endRow: 9, endCol: 20, speed: 98, hardOnly: true }
    ],
    fallingRocks: [
      { row: 7, col: 20, radius: 1.3, period: 3.6 }
    ],
    enemies: [
      { type: 'patrol', row: 7, col: 6, waypoints: [{ row: 7, col: 2 }, { row: 7, col: 15 }], speed: 90 },
      { type: 'chaser', row: 5, col: 20, speed: 82, visionRadius: 195 },
      { type: 'patrol', row: 13, col: 18, waypoints: [{ row: 13, col: 10 }, { row: 13, col: 25 }], speed: 90, hardOnly: true }
    ],
    unlockRule: { type: 'relics_and_chests' }
  },

  {
    id: 8,
    mapId: 1,
    title: 'Cavern of Fireflies',
    missionType: 'stealth_heist',
    environment: 'Pitch-black limestone cave system lit by your oil lantern, subterranean streams, and hovering wisps',
    mission: 'Navigate the dark caverns by lantern glow to recover all 3 Phosphor Relics and open the Amber Chest while dodging rockfalls and Cave Wisps.',
    objective: 'Recover all 3 Phosphor Relics, open the Amber Chest, and reach the East Exit.',
    baseTime: 180,
    basePoints: 550,
    darkness: true,
    hints: [
      'Your lantern cuts through cavern darkness—follow the golden minimap in the corner to orient yourself.',
      'Jump 1-tile subterranean streams (~) with Space and climb vine walls (L) into hidden pockets.',
      'Wait out falling rock shadow rings before stepping underneath.'
    ],
    reward: {
      id: 'item_amber_shard',
      name: 'Luminous Amber Shard',
      category: 'Treasure Piece',
      description: 'Fossilized golden resin glowing warmly in pitch-dark caverns.'
    },
    grid: [
      '############################',
      '#......#............#.....X#',
      '#..##..#..####..##..#..##..#',
      '#..#......~.........~......#',
      '#..#..SSS.~..####...~......#',
      '#..####...~..#..#...####.###',
      '#.........#..#..#..........#',
      '###..######.....######..T..#',
      '#............~.............#',
      '#...SSS......B......SSS....#',
      '#............~.............#',
      '#..####...#######...####...#',
      '#..#....................#..#',
      '#..#....................#..#',
      '############################'
    ],
    playerStart: { row: 13, col: 5 },
    coins: [
      { row: 1, col: 14 },
      { row: 6, col: 6 },
      { row: 13, col: 22 }
    ],
    herbs: [
      { row: 13, col: 12, heal: 30, easyOnly: true },
      { row: 6, col: 19, heal: 25 }
    ],
    relics: [
      { id: 'ph1', row: 1, col: 1, name: 'Phosphor Crystal I' },
      { id: 'ph2', row: 4, col: 17, name: 'Phosphor Crystal II' },
      { id: 'ph3', row: 13, col: 25, name: 'Phosphor Crystal III' }
    ],
    chests: [{ id: 'c8', row: 1, col: 24, coins: 4, containsRelic: true }],
    traps: [
      { type: 'spikes', row: 8, col: 5, period: 2.4 },
      { type: 'spikes', row: 8, col: 22, period: 2.4, hardOnly: true }
    ],
    fallingRocks: [
      { row: 6, col: 21, radius: 1.3, period: 3.5 },
      { row: 12, col: 15, radius: 1.25, period: 4.0, hardOnly: true }
    ],
    enemies: [
      { type: 'chaser', row: 3, col: 15, speed: 74, visionRadius: 185 },
      { type: 'chaser', row: 8, col: 18, speed: 76, visionRadius: 185, hardOnly: true }
    ],
    unlockRule: { type: 'relics_and_chests' }
  },

  {
    id: 9,
    mapId: 1,
    title: 'Shrine of the Twin Vines',
    missionType: 'sanctum_trial',
    environment: 'Symmetrical sunken shrine uniting pressure plates, twin key wings, secret alcoves, and patrolling guards',
    mission: 'Break the cracked north alcove (?) for a shortcut, push both monoliths onto P plates, seize the Bronze Key, and unlock the Inner Sanctum.',
    objective: 'Press both Plates (P), unlock the Sanctum Door, open the Chest, and exit.',
    baseTime: 190,
    basePoints: 580,
    darkness: false,
    hints: [
      'Push the west and east stone blocks north onto both P plates across the central courtyard.',
      'A cracked wall (?) near the north vault opens a flanking route around the dart turret.',
      'Collect the Sanctum Bronze Key in the center pool dais and unlock the east Sanctum Door.'
    ],
    reward: {
      id: 'item_warden_medallion',
      name: 'Temple Warden Medallion',
      category: 'Ancient Artifact',
      description: 'Heavy bronze medallion worn by the jungle sanctum keepers.'
    },
    grid: [
      '############################',
      '#....#................#...X#',
      '#....?...####..####...#....#',
      '#....#...#........#...###.##',
      '#..P.#...#........#.....P..#',
      '#........#........#........#',
      '#....L.......##.......L....#',
      '####...#####....#####...####',
      '#..........................#',
      '#..SSS.......T........SSS..#',
      '#..........................#',
      '#....####..........####....#',
      '#..........................#',
      '#..........................#',
      '############################'
    ],
    playerStart: { row: 13, col: 13 },
    coins: [
      { row: 1, col: 1 },
      { row: 1, col: 21 },
      { row: 12, col: 2 },
      { row: 12, col: 25 }
    ],
    herbs: [
      { row: 13, col: 3, heal: 25, easyOnly: true },
      { row: 5, col: 13, heal: 25 }
    ],
    pushBlocks: [
      { id: 'b9_l', row: 8, col: 3 },
      { id: 'b9_r', row: 8, col: 24 }
    ],
    keys: [{ id: 'k9_bronze', row: 4, col: 13, name: 'Sanctum Bronze Key' }],
    doors: [{ id: 'd9', row: 3, col: 25, keyId: 'k9_bronze', label: 'Sanctum Gate' }],
    chests: [{ id: 'c9', row: 1, col: 14, coins: 4, containsRelic: true }],
    traps: [
      { type: 'spikes', row: 10, col: 13, period: 2.3 },
      { type: 'blade', row: 8, col: 7, endRow: 8, endCol: 20, speed: 105 }
    ],
    enemies: [
      { type: 'turret', row: 1, col: 7, fireDir: 'E', firePeriod: 2.6 },
      { type: 'patrol', row: 5, col: 14, waypoints: [{ row: 5, col: 10 }, { row: 5, col: 17 }], speed: 88, hardOnly: true }
    ],
    unlockRule: { type: 'plates_and_chests' }
  },

  {
    id: 10,
    mapId: 1,
    title: 'Heart of the Ruin',
    missionType: 'escape',
    environment: 'Grand Jungle Sanctum beneath a crumbling sunlit oculus — Map 1 Finale & Timed Escape',
    mission: 'Solve the sanctum mechanisms to unlock the Emerald Sun Compass Vault! Once you open the Grand Chest, the ceiling begins collapsing—race out before time expires!',
    objective: 'Solve all Sanctum locks, claim the Emerald Sun Compass, and ESCAPE the collapse!',
    baseTime: 225,
    basePoints: 760,
    darkness: false,
    hints: [
      'Push the South-West stone block onto P, flip both Guardian Levers, and take the Master Key from the South-East wing.',
      'Unlock the northern Vault Door and open the Grand Chest to claim the Emerald Sun Compass.',
      'WARNING: Claiming the Compass triggers a 50-second temple collapse—sprint and jump to the Exit!'
    ],
    reward: {
      id: 'item_emerald_compass',
      name: 'Emerald Sun Compass',
      category: 'Treasure Piece',
      description: 'First Major Realm Artifact. Unlocks The Lost Desert expedition.'
    },
    escapePhase: {
      duration: 50,
      message: 'SANCTUM COLLAPSING! Sprint and jump to the North-East Exit before the ruins cave in!',
      spawnRocks: [
        { row: 5, col: 14, radius: 1.35, period: 2.6 },
        { row: 8, col: 8, radius: 1.35, period: 2.8 },
        { row: 8, col: 21, radius: 1.35, period: 2.5 }
      ]
    },
    grid: [
      '##############################',
      '#......#............#.......X#',
      '#......#............#..####..#',
      '#..P.......##..##......#.....#',
      '####...#...##..##...##########',
      '#......#.....................#',
      '#..L......~~~..~~~......L....#',
      '#.........=B=..=B=...........#',
      '#..SSS....~~~..~~~.....SSS...#',
      '#............................#',
      '#....#####..........#####....#',
      '#.........#........#.........#',
      '#....T...............T.......#',
      '#............................#',
      '#............................#',
      '##############################'
    ],
    playerStart: { row: 14, col: 14 },
    coins: [
      { row: 1, col: 1 },
      { row: 1, col: 25 },
      { row: 9, col: 14 },
      { row: 13, col: 2 }
    ],
    herbs: [
      { row: 13, col: 26, heal: 30, easyOnly: true },
      { row: 5, col: 14, heal: 25 }
    ],
    pushBlocks: [{ id: 'b10', row: 9, col: 3 }],
    switches: [
      { id: 'sw10_a', row: 5, col: 1, label: 'West Sanctum Lever' },
      { id: 'sw10_b', row: 5, col: 28, label: 'East Sanctum Lever' }
    ],
    keys: [{ id: 'k10_master', row: 13, col: 27, name: 'Jungle Master Key' }],
    doors: [{ id: 'd10', row: 3, col: 20, keyId: 'k10_master', label: 'Sun Compass Vault' }],
    chests: [{ id: 'c10', row: 1, col: 25, coins: 6, containsRelic: true, isGrandChest: true }],
    traps: [
      { type: 'spikes', row: 9, col: 14, period: 2.2 },
      { type: 'blade', row: 3, col: 24, endRow: 3, endCol: 28, speed: 105 }
    ],
    fallingRocks: [
      { row: 9, col: 22, radius: 1.25, period: 3.6 }
    ],
    enemies: [
      { type: 'patrol', row: 9, col: 10, waypoints: [{ row: 9, col: 6 }, { row: 9, col: 23 }], speed: 92 },
      { type: 'chaser', row: 2, col: 15, speed: 82, visionRadius: 200, hardOnly: true }
    ],
    unlockRule: { type: 'combo_all' }
  },

  // =========================================================================
  // MAP 2: THE LOST DESERT (Levels 11 – 20)
  // =========================================================================
  {
    id: 11,
    mapId: 2,
    title: 'Buried Obelisk',
    missionType: 'relic_hunt',
    environment: 'Expansive starlit sandstone dunes dotted with quicksand sinks, crumbling ledges, and buried oasis ruins',
    mission: 'Cross the quicksand canyon via sandstone ledges and leap canyon gaps (Space) to claim the Obelisk Key and unlock the Pyramid Descent Gate.',
    objective: 'Evade quicksand, collect the Obelisk Key, open the Chest, unlock the Gate, and exit.',
    baseTime: 160,
    basePoints: 500,
    darkness: false,
    hints: [
      'Quicksand (,) slows your stride—jump (Space) across narrow sand chasms (~) instead.',
      'Climb the sandstone cliff ladder (L) on the west wing to reach the Obelisk Key.',
      'Use tattered desert curtains (S) to hide from the patrolling Desert Guard.'
    ],
    reward: {
      id: 'item_obelisk_key',
      name: 'Sandstone Obelisk Key',
      category: 'Key',
      description: 'Carved limestone key etched with desert constellation notches.'
    },
    grid: [
      '##########################',
      '#....,,,.......#........X#',
      '#....,,,.......#...####..#',
      '#..........L...#.........#',
      '####..####.#####...###.###',
      '#..............~.........#',
      '#..SSS....,,,..B...SSS...#',
      '#.........,,,..~.........#',
      '#..####........#...####..#',
      '#..............#.........#',
      '#....,,,...........,,,...#',
      '#....,,,....T......,,,...#',
      '#........................#',
      '##########################'
    ],
    playerStart: { row: 12, col: 12 },
    coins: [
      { row: 1, col: 12 },
      { row: 6, col: 23 },
      { row: 12, col: 2 }
    ],
    herbs: [
      { row: 12, col: 23, heal: 25, easyOnly: true },
      { row: 9, col: 12, heal: 25 }
    ],
    keys: [{ id: 'k11_obelisk', row: 1, col: 1, name: 'Obelisk Key' }],
    doors: [{ id: 'd11', row: 4, col: 22, keyId: 'k11_obelisk', label: 'Pyramid Descent Gate' }],
    chests: [{ id: 'c11', row: 1, col: 13, coins: 4, containsRelic: true }],
    traps: [
      { type: 'spikes', row: 5, col: 6, period: 2.5, hardOnly: true }
    ],
    enemies: [
      { type: 'patrol', row: 9, col: 6, waypoints: [{ row: 9, col: 2 }, { row: 9, col: 12 }], speed: 88 }
    ],
    unlockRule: { type: 'chests_all' }
  },

  {
    id: 12,
    mapId: 2,
    title: 'Hall of Sun Mirrors',
    missionType: 'sanctum_trial',
    environment: 'Sprawling sandstone prism gallery pierced by an ancient golden starbeam and dart traps',
    mission: 'Navigate the mirror colonnade, leap the sand trench, and rotate the 4 Bronze Mirrors (E) so the starbeam bounces cleanly into the Golden Scarab Receptor.',
    objective: 'Rotate all 4 Bronze Mirrors (E) to focus the starbeam onto the Receptor Crystal.',
    baseTime: 175,
    basePoints: 540,
    darkness: false,
    hints: [
      'Rotate mirrors with E: beam enters at (2,1) East -> bounce South at (2,15) -> West at (6,15) -> South at (6,6) -> East at (11,6) into (11,22)!',
      'Jump (Space) across the center sand pit or circle the southern walkway.',
      'Stay clear of the sweeping blade along the lower colonnade.'
    ],
    reward: {
      id: 'item_solar_lens',
      name: 'Solar Prism Lens',
      category: 'Ancient Artifact',
      description: 'Cut desert crystal that focuses faint starlight into searing golden rays.'
    },
    grid: [
      '##########################',
      '#........................#',
      '#..................#.....#',
      '#.....#............#.....#',
      '#.....#....~~~...........#',
      '#..........=B=...........#',
      '#..........~~~...........#',
      '#..........#.............#',
      '#..........#.............#',
      '#..SSS..............SSS..#',
      '#........................#',
      '#.......................X#',
      '#........................#',
      '##########################'
    ],
    playerStart: { row: 12, col: 2 },
    coins: [
      { row: 1, col: 23 },
      { row: 5, col: 2 },
      { row: 10, col: 18 }
    ],
    herbs: [
      { row: 12, col: 22, heal: 25, easyOnly: true },
      { row: 7, col: 22, heal: 25 }
    ],
    mirrorPuzzle: {
      emitter: { row: 2, col: 1, dir: 'E' },
      target: { row: 11, col: 22 },
      mirrors: [
        { id: 'm12_1', row: 2, col: 15, initial: 'slash' },
        { id: 'm12_2', row: 6, col: 15, initial: 'backslash' },
        { id: 'm12_3', row: 6, col: 6, initial: 'backslash' },
        { id: 'm12_4', row: 11, col: 6, initial: 'slash' }
      ]
    },
    traps: [
      { type: 'blade', row: 10, col: 8, endRow: 10, endCol: 20, speed: 102 },
      { type: 'spikes', row: 4, col: 10, period: 2.4, hardOnly: true }
    ],
    enemies: [
      { type: 'patrol', row: 3, col: 21, waypoints: [{ row: 1, col: 21 }, { row: 7, col: 21 }], speed: 88, hardOnly: true }
    ],
    unlockRule: { type: 'mirrors_hit' }
  },

  {
    id: 13,
    mapId: 2,
    title: 'Sunken Treasury Stairs',
    missionType: 'relic_hunt',
    environment: 'Three-winged subterranean limestone pyramid patrolled by Tomb Mummies and rockfall traps',
    mission: 'Infiltrate the West Wing for the Sandstone Key, cross into the guarded Central Vault for the Treasury Key, and unlock the East Exit Crypt.',
    objective: 'Collect both Treasury Keys, open the Electrum Chest, and reach the East Exit.',
    baseTime: 180,
    basePoints: 570,
    darkness: false,
    hints: [
      'Grab the Sandstone West Key in the lower-left wing first to open the West Treasury Door.',
      'Inside the Central Vault awaits the Treasury East Key—hide in shadow curtains (S) if a Mummy spots you.',
      'Jump over collapsing tiles (B) and hidden traps (T) on the east dash.'
    ],
    reward: {
      id: 'item_electrum_coin',
      name: 'Pharaoh’s Electrum Coin',
      category: 'Coin',
      description: 'Pale gold-silver alloy coin minted under a forgotten desert dynasty.'
    },
    grid: [
      '##########################',
      '#......#........#.......X#',
      '#......#........#........#',
      '#......#........#........#',
      '###.####........####.#####',
      '#......~........~........#',
      '#..SSS.B........B..SSS...#',
      '#......~........~........#',
      '#......#........#........#',
      '#..T...####..####....T...#',
      '#........................#',
      '#....###..........###....#',
      '#........................#',
      '##########################'
    ],
    playerStart: { row: 12, col: 12 },
    coins: [
      { row: 1, col: 4 },
      { row: 1, col: 12 },
      { row: 11, col: 23 }
    ],
    herbs: [
      { row: 12, col: 2, heal: 25, easyOnly: true },
      { row: 7, col: 12, heal: 25 }
    ],
    keys: [
      { id: 'k13_west', row: 11, col: 1, name: 'Sandstone West Key' },
      { id: 'k13_east', row: 2, col: 11, name: 'Treasury East Key' }
    ],
    doors: [
      { id: 'd13_w', row: 4, col: 3, keyId: 'k13_west', label: 'West Treasury Door' },
      { id: 'd13_e', row: 4, col: 20, keyId: 'k13_east', label: 'East Exit Door' }
    ],
    chests: [{ id: 'c13', row: 1, col: 1, coins: 4, containsRelic: true }],
    traps: [
      { type: 'spikes', row: 10, col: 12, period: 2.3 },
      { type: 'spikes', row: 6, col: 12, period: 2.4, hardOnly: true }
    ],
    fallingRocks: [
      { row: 10, col: 20, radius: 1.25, period: 3.7 }
    ],
    enemies: [
      { type: 'patrol', row: 10, col: 8, waypoints: [{ row: 10, col: 3 }, { row: 10, col: 21 }], speed: 94 },
      { type: 'patrol', row: 3, col: 12, waypoints: [{ row: 2, col: 9 }, { row: 2, col: 14 }], speed: 90, hardOnly: true }
    ],
    unlockRule: { type: 'chests_all' }
  },

  {
    id: 14,
    mapId: 2,
    title: 'Mirage Cartographer',
    missionType: 'map_pieces',
    environment: 'Sandstorm-shrouded excavation camp concealing buried star charts and hunting Scarab Seekers',
    mission: 'Search the dust-choked ruins by lantern light, crack open the secret north wall (?), and gather all 3 Star Chart Fragments before claiming the Chest.',
    objective: 'Break the secret wall (?), collect all 3 Star Chart Pieces, open the Chest, and exit.',
    baseTime: 185,
    basePoints: 590,
    darkness: true,
    hints: [
      'A cracked sandstone wall (?) hides the upper-west Star Chart alcove—press E to break inside.',
      'Use stealth alcoves (S) when Scarab Seekers close in through the sandstorm.',
      'Climb the northern ladder (L) to reach the eastern terrace.'
    ],
    reward: {
      id: 'item_star_parchment',
      name: 'Star Chart Parchment',
      category: 'Secret Clue',
      description: 'Annotated desert constellation parchment guiding to the Astral Tomb.'
    },
    grid: [
      '############################',
      '#........#................X#',
      '#........?...........####..#',
      '#........#....###....#.....#',
      '#..####..#....#......#.....#',
      '#........~....#..SSS.#..L..#',
      '#...SSS..B....#............#',
      '#........~....#####..###.###',
      '#..........................#',
      '#....,,,......T.....,,,....#',
      '#....,,,............,,,....#',
      '#..###......#####......###.#',
      '#..........................#',
      '#..........................#',
      '############################'
    ],
    playerStart: { row: 13, col: 3 },
    coins: [
      { row: 1, col: 1 },
      { row: 8, col: 13 },
      { row: 13, col: 24 }
    ],
    herbs: [
      { row: 12, col: 13, heal: 30, easyOnly: true },
      { row: 5, col: 18, heal: 25 }
    ],
    relics: [
      { id: 'sc14_1', row: 2, col: 2, name: 'Constellation Shard I' },
      { id: 'sc14_2', row: 12, col: 25, name: 'Constellation Shard II' },
      { id: 'sc14_3', row: 4, col: 24, name: 'Constellation Shard III' }
    ],
    chests: [{ id: 'c14', row: 1, col: 6, coins: 4, containsRelic: true }],
    traps: [
      { type: 'spikes', row: 8, col: 19, period: 2.4 }
    ],
    enemies: [
      { type: 'chaser', row: 8, col: 22, speed: 82, visionRadius: 195 },
      { type: 'chaser', row: 5, col: 11, speed: 84, visionRadius: 195, hardOnly: true }
    ],
    unlockRule: { type: 'relics_and_chests' }
  },

  {
    id: 15,
    mapId: 2,
    title: 'Sphinx of Obsidian',
    missionType: 'sanctum_trial',
    environment: 'Monumental sandstone counterweight hall guarded by twin dart obelisks and rockfalls',
    mission: 'Maneuver all 3 obsidian counterweights across the hall onto the Sphinx Scales (P) while timing turret volleys and falling debris.',
    objective: 'Slide all 3 Blocks onto Pressure Plates (P) and reach the North-West Exit.',
    baseTime: 190,
    basePoints: 610,
    darkness: false,
    hints: [
      'Always keep one open tile behind a block before pushing it—start with the center counterweight.',
      'Jump over dart projectiles (Space) or wait behind the stone pillars.',
      'Press R to reset the chamber immediately if you wedge a block.'
    ],
    reward: {
      id: 'item_sphinx_eye',
      name: 'Obsidian Sphinx Eye',
      category: 'Treasure Piece',
      description: 'Polished volcanic glass inlaid with a glowing solar iris.'
    },
    grid: [
      '##########################',
      '#X.......................#',
      '####..P.....P.....P...####',
      '#........................#',
      '#........................#',
      '#.....####......####.....#',
      '#........................#',
      '#........................#',
      '#..T......~~~..~~~....T..#',
      '#.........=B=..=B=.......#',
      '#..SSS....~~~..~~~...SSS.#',
      '#........................#',
      '#........................#',
      '##########################'
    ],
    playerStart: { row: 12, col: 12 },
    coins: [
      { row: 3, col: 1 },
      { row: 3, col: 24 },
      { row: 11, col: 2 }
    ],
    herbs: [
      { row: 12, col: 23, heal: 25, easyOnly: true },
      { row: 6, col: 12, heal: 25 }
    ],
    pushBlocks: [
      { id: 's15_1', row: 6, col: 6 },
      { id: 's15_2', row: 6, col: 12 },
      { id: 's15_3', row: 6, col: 18 }
    ],
    traps: [
      { type: 'spikes', row: 4, col: 12, period: 2.3 },
      { type: 'spikes', row: 7, col: 4, period: 2.5, hardOnly: true }
    ],
    fallingRocks: [
      { row: 7, col: 19, radius: 1.3, period: 3.6 }
    ],
    enemies: [
      { type: 'turret', row: 4, col: 24, fireDir: 'W', firePeriod: 2.4 },
      { type: 'turret', row: 7, col: 1, fireDir: 'E', firePeriod: 2.7, hardOnly: true }
    ],
    unlockRule: { type: 'plates_all' }
  },

  {
    id: 16,
    mapId: 2,
    title: 'Chamber of Shifting Sands',
    missionType: 'sanctum_trial',
    environment: 'Quicksilver-sand arena with four coupled sandstone obelisk switches across crumbling bridges',
    mission: 'Each obelisk switch toggles itself and its clockwise neighbor. Synchronize all 4 obelisks to green, open the Hourglass Chest, and escape east.',
    objective: 'Turn all 4 Linked Obelisks ON simultaneously, open the Chest, and exit.',
    baseTime: 190,
    basePoints: 630,
    darkness: false,
    hints: [
      'NW toggles NW+NE, NE toggles NE+SE, SE toggles SE+SW, SW toggles SW+NW.',
      'Since NW & SW start ON while NE & SE start OFF, flipping NE once? Wait: check the central plaque or watch which obelisks glow—flip SE then NE? Better: flip NE (turns NE ON, SE ON) or check live indicator!',
      'Jump over quicksand edges (~) and use stealth curtains (S) to dodge patrols.'
    ],
    reward: {
      id: 'item_hourglass_key',
      name: 'Hourglass Brass Key',
      category: 'Key',
      description: 'Double-bitted key filled with shimmering golden quartz sand.'
    },
    grid: [
      '##########################',
      '#...,,,............,,,..X#',
      '#........................#',
      '#....####........####....#',
      '#..........~~~...........#',
      '#...SSS....=B=....SSS....#',
      '#..........~~~...........#',
      '#......####..####........#',
      '#........................#',
      '#....####........####....#',
      '#........................#',
      '#...,,,.....T......,,,...#',
      '#........................#',
      '##########################'
    ],
    playerStart: { row: 12, col: 12 },
    coins: [
      { row: 2, col: 12 },
      { row: 8, col: 2 },
      { row: 8, col: 23 }
    ],
    herbs: [
      { row: 12, col: 2, heal: 25, easyOnly: true },
      { row: 8, col: 12, heal: 25 }
    ],
    plaques: [
      {
        row: 8,
        col: 13,
        title: 'Linked Obelisks',
        text: 'Each switch toggles itself and its clockwise neighbor. Turn all 4 green to unlock the chest wing!'
      }
    ],
    switches: [
      { id: 'l1', row: 2, col: 2, initialOn: true, togglesIds: ['l1', 'l2'], label: 'Obelisk NW' },
      { id: 'l2', row: 2, col: 23, initialOn: false, togglesIds: ['l2', 'l3'], label: 'Obelisk NE' },
      { id: 'l3', row: 10, col: 23, initialOn: false, togglesIds: ['l3', 'l4'], label: 'Obelisk SE' },
      { id: 'l4', row: 10, col: 2, initialOn: true, togglesIds: ['l4', 'l1'], label: 'Obelisk SW' }
    ],
    chests: [{ id: 'c16', row: 1, col: 12, coins: 4, containsRelic: true }],
    traps: [
      { type: 'blade', row: 6, col: 3, endRow: 6, endCol: 22, speed: 105, hardOnly: true }
    ],
    enemies: [
      { type: 'patrol', row: 8, col: 18, waypoints: [{ row: 8, col: 3 }, { row: 8, col: 22 }], speed: 92 }
    ],
    unlockRule: { type: 'switches_and_chests' }
  },

  {
    id: 17,
    mapId: 2,
    title: 'Catacomb Torch Signal',
    missionType: 'escape',
    environment: 'Dark limestone catacomb lit by four ritual braziers that awaken an ancient sand-collapse',
    mission: 'Ignite all 4 Braziers in strict numerical order (1 → 2 → 3 → 4) by lantern light. Lighting the 4th Brazier shakes the catacomb—sprint to the North Exit before collapse!',
    objective: 'Light all 4 Braziers in order (1 → 2 → 3 → 4), then ESCAPE north!',
    baseTime: 195,
    basePoints: 660,
    darkness: true,
    hints: [
      'Torch 1 = South-East, Torch 2 = South-West, Torch 3 = Center-West cliff (L), Torch 4 = North-West.',
      'Hide in alcoves (S) when Tomb Stalkers prowl past intersections.',
      'Once Torch 4 flares, race east to X within the 45-second escape countdown!'
    ],
    reward: {
      id: 'item_torch_coin',
      name: 'Torchbearer Gold Coin',
      category: 'Coin',
      description: 'Crisp gold piece stamped with a blazing temple brazier.'
    },
    escapePhase: {
      duration: 45,
      message: 'CATACOMB TREMORS! Race east through the dark corridors to the North-East Exit!',
      spawnRocks: [
        { row: 3, col: 14, radius: 1.3, period: 2.7 },
        { row: 8, col: 19, radius: 1.3, period: 2.5 }
      ]
    },
    grid: [
      '############################',
      '#.........#...............X#',
      '#..####...#...#####..####..#',
      '#.........#..........#.....#',
      '#..#####..#####......#.....#',
      '#..L..........~......####..#',
      '#.............B............#',
      '#...SSS.......~......SSS...#',
      '#.............#............#',
      '#..#####..#####..######....#',
      '#..#.......................#',
      '#..#..T...........T........#',
      '#..........................#',
      '############################'
    ],
    playerStart: { row: 12, col: 13 },
    coins: [
      { row: 1, col: 1 },
      { row: 6, col: 25 },
      { row: 10, col: 5 }
    ],
    herbs: [
      { row: 12, col: 3, heal: 30, easyOnly: true },
      { row: 6, col: 10, heal: 25 }
    ],
    switches: [
      { id: 'br1', row: 11, col: 24, orderIndex: 1, label: 'Brazier I' },
      { id: 'br2', row: 11, col: 1, orderIndex: 2, label: 'Brazier II' },
      { id: 'br3', row: 6, col: 6, orderIndex: 3, label: 'Brazier III' },
      { id: 'br4', row: 1, col: 2, orderIndex: 4, label: 'Brazier IV' }
    ],
    traps: [
      { type: 'spikes', row: 8, col: 19, period: 2.3 }
    ],
    enemies: [
      { type: 'patrol', row: 8, col: 10, waypoints: [{ row: 8, col: 2 }, { row: 8, col: 12 }], speed: 94 },
      { type: 'chaser', row: 3, col: 18, speed: 82, visionRadius: 190 }
    ],
    unlockRule: { type: 'switches_order' }
  },

  {
    id: 18,
    mapId: 2,
    title: 'Seal of Four Canopic Jars',
    missionType: 'sanctum_trial',
    environment: 'Grand burial sanctuary with four alabaster jar pedestals guarded by twin sweeping blades',
    mission: 'Read the Funerary Ledger in the central crypt (E), cross the sweeping blade tracks, and align all 4 Canopic Pedestals.',
    objective: 'Read the Ledger, align all 4 Canopic Pedestals, and reach the North Exit.',
    baseTime: 185,
    basePoints: 670,
    darkness: false,
    hints: [
      'Funerary Ledger: NW = Jackal, NE = Falcon, SW = Scarab, SE = Ibis.',
      'Use Sprint (Shift) and Jump (Space) cleanly across blade grooves and hidden traps (T).',
      'Watch out for the eastern Dart Obelisk on Hard difficulty.'
    ],
    reward: {
      id: 'item_alabaster_seal',
      name: 'Royal Alabaster Seal',
      category: 'Ancient Artifact',
      description: 'Ivory-toned royal cylinder carved with protective cartouches.'
    },
    grid: [
      '##########################',
      '#...........X............#',
      '#..####....###....####...#',
      '#..#.................#...#',
      '#..#..SSS.......SSS..#...#',
      '#........................#',
      '#......####..####........#',
      '#......#........#........#',
      '#......####..####........#',
      '#........................#',
      '#..T.................T...#',
      '#..####.........####.....#',
      '#........................#',
      '##########################'
    ],
    playerStart: { row: 12, col: 12 },
    coins: [
      { row: 1, col: 2 },
      { row: 1, col: 23 },
      { row: 7, col: 11 }
    ],
    herbs: [
      { row: 12, col: 2, heal: 25, easyOnly: true },
      { row: 7, col: 12, heal: 25 }
    ],
    plaques: [
      {
        row: 7,
        col: 13,
        title: 'Funerary Ledger',
        text: 'NW Vessel: Jackal. NE Vessel: Falcon. SW Vessel: Scarab. SE Vessel: Ibis.'
      }
    ],
    pedestals: [
      { id: 'jar_nw', row: 3, col: 5, options: ['Jackal', 'Falcon', 'Scarab', 'Ibis'], target: 'Jackal', label: 'NW Vessel' },
      { id: 'jar_ne', row: 3, col: 20, options: ['Jackal', 'Falcon', 'Scarab', 'Ibis'], target: 'Falcon', label: 'NE Vessel' },
      { id: 'jar_sw', row: 10, col: 5, options: ['Jackal', 'Falcon', 'Scarab', 'Ibis'], target: 'Scarab', label: 'SW Vessel' },
      { id: 'jar_se', row: 10, col: 20, options: ['Jackal', 'Falcon', 'Scarab', 'Ibis'], target: 'Ibis', label: 'SE Vessel' }
    ],
    traps: [
      { type: 'blade', row: 5, col: 3, endRow: 5, endCol: 22, speed: 110 },
      { type: 'blade', row: 9, col: 3, endRow: 9, endCol: 22, speed: 105 }
    ],
    enemies: [
      { type: 'turret', row: 6, col: 24, fireDir: 'W', firePeriod: 2.3, hardOnly: true },
      { type: 'patrol', row: 12, col: 18, waypoints: [{ row: 12, col: 6 }, { row: 12, col: 22 }], speed: 92, hardOnly: true }
    ],
    unlockRule: { type: 'pedestals_all' }
  },

  {
    id: 19,
    mapId: 2,
    title: 'Pyramid Labyrinth Doors',
    missionType: 'stealth_heist',
    environment: 'Three-winged sandstone labyrinth with secret mortar tunnels, collapsing chasms, and sweeping blades',
    mission: 'Break the West Wing secret wall (?) for the Sun Key, evade the Tomb Stalker, unlock the Bull Gate, and claim the Labyrinth Crown Chest.',
    objective: 'Break the West secret wall, take the Sun Key, unlock the Bull Gate, open the Chest, and exit.',
    baseTime: 195,
    basePoints: 700,
    darkness: false,
    hints: [
      'Break through the cracked west wall (?) with E to enter the Sun Key vault.',
      'Duck into stealth curtains (S) to shake off the patrolling Stalker in the south hall.',
      'Unlock the eastern Bull Gate (E), grab the chest in the center sanctum, and head east to X.'
    ],
    reward: {
      id: 'item_labyrinth_crown',
      name: 'Labyrinth Crown Fragment',
      category: 'Treasure Piece',
      description: 'Jagged golden diadem fragment etched with pyramid corridors.'
    },
    grid: [
      '############################',
      '#......#..........#.......X#',
      '#......#..........#........#',
      '#......#..........#........#',
      '###?####..######..#####.####',
      '#...............~..........#',
      '#...SSS.........B...SSS....#',
      '#...............~..........#',
      '#..####...####..#...####...#',
      '#..........................#',
      '#..T....................T..#',
      '#....###...........###.....#',
      '#..........................#',
      '############################'
    ],
    playerStart: { row: 12, col: 13 },
    coins: [
      { row: 1, col: 1 },
      { row: 5, col: 25 },
      { row: 10, col: 13 }
    ],
    herbs: [
      { row: 12, col: 3, heal: 25, easyOnly: true },
      { row: 9, col: 13, heal: 25 }
    ],
    plaques: [
      {
        row: 9,
        col: 14,
        title: 'Labyrinth Plaque',
        text: 'The Sun Key waits behind cracked mortar in the West Wing (?). Unlock the East Bull Gate for the Exit.'
      }
    ],
    keys: [{ id: 'k19_sun', row: 2, col: 2, name: 'Sun Key' }],
    doors: [{ id: 'd19_bull', row: 4, col: 23, keyId: 'k19_sun', label: 'Bull Gate' }],
    chests: [{ id: 'c19', row: 1, col: 12, coins: 5, containsRelic: true }],
    traps: [
      { type: 'blade', row: 5, col: 2, endRow: 5, endCol: 14, speed: 112 },
      { type: 'spikes', row: 9, col: 7, period: 2.3 }
    ],
    fallingRocks: [
      { row: 9, col: 20, radius: 1.3, period: 3.4 }
    ],
    enemies: [
      { type: 'chaser', row: 10, col: 19, speed: 84, visionRadius: 195 },
      { type: 'patrol', row: 2, col: 14, waypoints: [{ row: 2, col: 9 }, { row: 2, col: 16 }], speed: 94, hardOnly: true }
    ],
    unlockRule: { type: 'chests_all' }
  },

  {
    id: 20,
    mapId: 2,
    title: 'Tomb of the Astral King',
    missionType: 'escape',
    environment: 'Star-domed royal burial vault — Map 2 Finale & Pyramid Collapse',
    mission: 'Conquer The Lost Desert! Align the 3 Astral Mirrors, push the Sarcophagus Block onto P, and open the Royal Chest—then sprint out as the pyramid collapses!',
    objective: 'Solve mirrors & block dais, open the Royal Chest, and ESCAPE the falling vault!',
    baseTime: 235,
    basePoints: 840,
    darkness: false,
    hints: [
      'Rotate the 3 mirrors: East (row 2) -> South (col 21) -> West (row 8) -> North into Receptor (4, 11)!',
      'Push the Sarcophagus Block onto P in the southwest chamber.',
      'Opening the Royal Chest triggers a 50s pyramid collapse—bolt east through X!'
    ],
    reward: {
      id: 'item_astrolabe_dawn',
      name: 'Astrolabe of Dawn',
      category: 'Treasure Piece',
      description: 'Second Major Realm Artifact. Unlocks The Shadow Fortress expedition.'
    },
    escapePhase: {
      duration: 50,
      message: 'PYRAMID COLLAPSING! Sprint past falling sandstone to the North-East Exit!',
      spawnRocks: [
        { row: 5, col: 17, radius: 1.4, period: 2.4 },
        { row: 9, col: 11, radius: 1.4, period: 2.6 },
        { row: 4, col: 23, radius: 1.3, period: 2.7 }
      ]
    },
    grid: [
      '##############################',
      '#....................#......X#',
      '#.....#..............#.......#',
      '#.....#..............#..###..#',
      '#.........##.................#',
      '#.........##.................#',
      '#..P...........~~~...........#',
      '#..............=B=...........#',
      '#..............~~~...........#',
      '#..SSS..................SSS..#',
      '#............................#',
      '#....####..........####......#',
      '#............................#',
      '#............................#',
      '##############################'
    ],
    playerStart: { row: 13, col: 14 },
    coins: [
      { row: 1, col: 1 },
      { row: 1, col: 25 },
      { row: 12, col: 3 },
      { row: 12, col: 26 }
    ],
    herbs: [
      { row: 13, col: 3, heal: 30, easyOnly: true },
      { row: 9, col: 14, heal: 25 }
    ],
    pushBlocks: [{ id: 'b20', row: 9, col: 6 }],
    mirrorPuzzle: {
      emitter: { row: 2, col: 11, dir: 'E' },
      target: { row: 4, col: 12 },
      mirrors: [
        { id: 'm20_1', row: 2, col: 19, initial: 'slash' },
        { id: 'm20_2', row: 8, col: 19, initial: 'backslash' },
        { id: 'm20_3', row: 8, col: 12, initial: 'slash' }
      ]
    },
    chests: [{ id: 'c20', row: 1, col: 18, coins: 6, containsRelic: true, isGrandChest: true }],
    traps: [
      { type: 'spikes', row: 5, col: 6, period: 2.2 },
      { type: 'blade', row: 10, col: 5, endRow: 10, endCol: 24, speed: 116 }
    ],
    fallingRocks: [
      { row: 6, col: 24, radius: 1.3, period: 3.5 }
    ],
    enemies: [
      { type: 'patrol', row: 6, col: 18, waypoints: [{ row: 4, col: 18 }, { row: 9, col: 18 }], speed: 98 },
      { type: 'turret', row: 1, col: 1, fireDir: 'S', firePeriod: 2.3, hardOnly: true }
    ],
    unlockRule: { type: 'combo_all' }
  },

  // =========================================================================
  // MAP 3: THE SHADOW FORTRESS (Levels 21 – 30)
  // =========================================================================
  {
    id: 21,
    mapId: 3,
    title: 'Iron Portcullis Gate',
    missionType: 'stealth_heist',
    environment: 'Rain-slicked basalt barbican guarded by patrolling Shadow Knights, abyss gaps, and iron portcullis',
    mission: 'Infiltrate the outer Shadow Fortress using shadow alcoves (S), scale the west rampart (L), claim the Iron Key, and breach the Portcullis.',
    objective: 'Steal the Iron Key, unlock the Portcullis, open the Guardhouse Chest, and exit.',
    baseTime: 180,
    basePoints: 720,
    darkness: false,
    hints: [
      'Hide inside shadow alcoves (S) when Shadow Knights sweep the courtyard.',
      'Jump over the chasm moat (~) or climb the west rampart ladder (L) to reach the Iron Key.',
      'Open the Guardhouse Chest east of the Portcullis before entering X.'
    ],
    reward: {
      id: 'item_iron_gate_key',
      name: 'Wrought Iron Gate Key',
      category: 'Key',
      description: 'Cold blackened iron key forged with fortress battlements.'
    },
    grid: [
      '############################',
      '#......#............#.....X#',
      '#......#...#####....#......#',
      '#......#............#......#',
      '#..L...######..######..###.#',
      '#............~.............#',
      '#...SSS......B.....SSS.....#',
      '#............~.............#',
      '#..####..########..####....#',
      '#..........................#',
      '#..T....................T..#',
      '#....###...........###.....#',
      '#..........................#',
      '############################'
    ],
    playerStart: { row: 12, col: 13 },
    coins: [
      { row: 1, col: 1 },
      { row: 1, col: 16 },
      { row: 9, col: 25 }
    ],
    herbs: [
      { row: 12, col: 2, heal: 25, easyOnly: true },
      { row: 6, col: 17, heal: 25 }
    ],
    keys: [{ id: 'k21_iron', row: 1, col: 2, name: 'Wrought Iron Key' }],
    doors: [{ id: 'd21', row: 4, col: 26, keyId: 'k21_iron', label: 'Iron Portcullis' }],
    chests: [{ id: 'c21', row: 2, col: 23, coins: 4, containsRelic: true }],
    traps: [
      { type: 'blade', row: 9, col: 3, endRow: 9, endCol: 22, speed: 118 },
      { type: 'spikes', row: 7, col: 17, period: 2.2 }
    ],
    enemies: [
      { type: 'patrol', row: 3, col: 13, waypoints: [{ row: 3, col: 8 }, { row: 3, col: 19 }], speed: 98 },
      { type: 'chaser', row: 6, col: 22, speed: 86, visionRadius: 205 }
    ],
    unlockRule: { type: 'chests_all' }
  },

  {
    id: 22,
    mapId: 3,
    title: 'Alchemist’s Sub-Vault',
    missionType: 'sanctum_trial',
    environment: 'Corrosive subterranean laboratory bridged by collapsing walkways and stone pressure runes',
    mission: 'Leap or skirt past corrosive pools (,), push both Reagent Crates across collapsing tiles onto runes (P), and open the Alchemist Chest.',
    objective: 'Push both Crates onto Pressure Plates (P), open the Chest, and exit.',
    baseTime: 185,
    basePoints: 740,
    darkness: false,
    hints: [
      'Corrosive pools (,) inflict damage over time—jump cleanly across narrow gaps (Space)!',
      'Push both Reagent Crates north onto the P plates before crossing to the Alchemist Chest.',
      'Watch the east and west dart turrets along the laboratory aisles.'
    ],
    reward: {
      id: 'item_mercury_coin',
      name: 'Alchemist’s Mercury Coin',
      category: 'Coin',
      description: 'Stamped silver-gray medallion bearing the alchemical glyph for quicksilver.'
    },
    grid: [
      '############################',
      '#....,,,...........,,,....X#',
      '#..P....................P..#',
      '#..........................#',
      '#.....####......####.......#',
      '#..........................#',
      '#...,,,......B.......,,,...#',
      '#............~.............#',
      '#...SSS.............SSS....#',
      '#..........................#',
      '#....####..........####....#',
      '#..T....................T..#',
      '#..........................#',
      '############################'
    ],
    playerStart: { row: 12, col: 13 },
    coins: [
      { row: 1, col: 1 },
      { row: 1, col: 24 },
      { row: 8, col: 13 }
    ],
    herbs: [
      { row: 12, col: 2, heal: 25, easyOnly: true },
      { row: 5, col: 13, heal: 25 }
    ],
    pushBlocks: [
      { id: 'al_1', row: 5, col: 3 },
      { id: 'al_2', row: 5, col: 24 }
    ],
    chests: [{ id: 'c22', row: 1, col: 13, coins: 4, containsRelic: true }],
    traps: [
      { type: 'spikes', row: 3, col: 13, period: 2.2 },
      { type: 'spikes', row: 9, col: 13, period: 2.2 }
    ],
    fallingRocks: [
      { row: 5, col: 17, radius: 1.25, period: 3.5 }
    ],
    enemies: [
      { type: 'turret', row: 9, col: 1, fireDir: 'E', firePeriod: 2.3 },
      { type: 'turret', row: 9, col: 26, fireDir: 'W', firePeriod: 2.5, hardOnly: true }
    ],
    unlockRule: { type: 'plates_and_chests' }
  },

  {
    id: 23,
    mapId: 3,
    title: 'Gallery of Silent Knights',
    missionType: 'stealth_heist',
    environment: 'Dark obsidian armor hall lit only by lantern light, hiding secret reliquaries and stalking Shadow Wraiths',
    mission: 'Slip through the dark armor gallery by lantern light, crack the secret wall (?), and steal all 3 Knight Crests plus the Vault Chest.',
    objective: 'Uncover the secret wall (?), collect all 3 Crests, open the Chest, and exit.',
    baseTime: 195,
    basePoints: 760,
    darkness: true,
    hints: [
      'Shadow alcoves (S) hide you from chasing Wraiths if you break their line of sight.',
      'Press E beside the cracked armor wall (?) in the upper-left hall to reach the Commander Crest.',
      'Sprint (Shift) and Jump (Space) past floor spikes and traps.'
    ],
    reward: {
      id: 'item_steel_crest',
      name: 'Black Steel Crest',
      category: 'Ancient Artifact',
      description: 'Engraved raven-and-shield crest pried from the fortress commander’s plinth.'
    },
    grid: [
      '############################',
      '#.......#.................X#',
      '#.......?.............###..#',
      '#.......#....#####....#....#',
      '#..###..#....#........#....#',
      '#..#.........#..SSS........#',
      '#..#..SSS....#.......####..#',
      '#..####......#####.........#',
      '#............~.............#',
      '#..T.........B........T....#',
      '#............~.............#',
      '#..####...#######...####...#',
      '#..........................#',
      '############################'
    ],
    playerStart: { row: 12, col: 3 },
    coins: [
      { row: 1, col: 1 },
      { row: 6, col: 25 },
      { row: 12, col: 24 }
    ],
    herbs: [
      { row: 12, col: 14, heal: 30, easyOnly: true },
      { row: 5, col: 10, heal: 25 }
    ],
    relics: [
      { id: 'kr1', row: 1, col: 2, name: 'Raven Crest' },
      { id: 'kr2', row: 12, col: 25, name: 'Gauntlet Crest' },
      { id: 'kr3', row: 1, col: 10, name: 'Commander Crest' }
    ],
    chests: [{ id: 'c23', row: 4, col: 25, coins: 5, containsRelic: true }],
    traps: [
      { type: 'spikes', row: 8, col: 6, period: 2.2 },
      { type: 'blade', row: 8, col: 16, endRow: 8, endCol: 25, speed: 112, hardOnly: true }
    ],
    enemies: [
      { type: 'patrol', row: 8, col: 19, waypoints: [{ row: 8, col: 15 }, { row: 8, col: 25 }], speed: 102 },
      { type: 'chaser', row: 3, col: 19, speed: 86, visionRadius: 205 }
    ],
    unlockRule: { type: 'relics_and_chests' }
  },

  {
    id: 24,
    mapId: 3,
    title: 'Clockwork Pendulum Corridor',
    missionType: 'sanctum_trial',
    environment: 'Machined brass gallery swept by high-speed pendulum blades, collapsing catwalks, and clockwork levers',
    mission: 'Cross four parallel pendulum tracks using Sprint (Shift) and Jump (Space) to throw all 3 Clockwork Levers and disable the vault lock.',
    objective: 'Throw all 3 Clockwork Levers while surviving pendulum blades & turret bolts.',
    baseTime: 195,
    basePoints: 790,
    darkness: false,
    hints: [
      'Time each crossing right after the pendulum blade sweeps past, then Sprint (Shift) across!',
      'Jump (Space) over narrow abyss gaps (~) along the central spine.',
      'Levers sit in the West, East, and North Crown Clockwork bays.'
    ],
    reward: {
      id: 'item_chronometer_gear',
      name: 'Chronometer Gear',
      category: 'Ancient Artifact',
      description: 'Precision-cut brass escapement wheel from the fortress clockwork.'
    },
    grid: [
      '############################',
      '#.........................X#',
      '#..####...~~~..~~~...####..#',
      '#.........=B=..=B=.........#',
      '#..####...~~~..~~~...####..#',
      '#..........................#',
      '#..####...########...####..#',
      '#..........................#',
      '#..####...########...####..#',
      '#..........................#',
      '#...SSS...............SSS..#',
      '#....T.................T...#',
      '#..........................#',
      '############################'
    ],
    playerStart: { row: 12, col: 13 },
    coins: [
      { row: 1, col: 2 },
      { row: 5, col: 13 },
      { row: 11, col: 25 }
    ],
    herbs: [
      { row: 12, col: 2, heal: 25, easyOnly: true },
      { row: 7, col: 13, heal: 25 }
    ],
    switches: [
      { id: 'ck1', row: 5, col: 1, label: 'West Gear Lever' },
      { id: 'ck2', row: 7, col: 26, label: 'East Gear Lever' },
      { id: 'ck3', row: 1, col: 13, label: 'Crown Gear Lever' }
    ],
    traps: [
      { type: 'blade', row: 5, col: 3, endRow: 5, endCol: 24, speed: 122 },
      { type: 'blade', row: 7, col: 3, endRow: 7, endCol: 24, speed: 126 },
      { type: 'blade', row: 9, col: 3, endRow: 9, endCol: 24, speed: 118, hardOnly: true }
    ],
    enemies: [
      { type: 'turret', row: 1, col: 24, fireDir: 'W', firePeriod: 2.3 },
      { type: 'turret', row: 9, col: 1, fireDir: 'E', firePeriod: 2.5, hardOnly: true }
    ],
    unlockRule: { type: 'switches_all' }
  },

  {
    id: 25,
    mapId: 3,
    title: 'Echoes of the Dungeon',
    missionType: 'escape',
    environment: 'Flooded stone cistern hung with five bronze warden bells and collapsing timber catwalks',
    mission: 'Ring all 5 Warden Bells in strict order (1 → 2 → 3 → 4 → 5) across fragile cistern bridges. Ringing the 5th Bell unleashes a flood surge—escape to X!',
    objective: 'Ring all 5 Bells in order (1 → 2 → 3 → 4 → 5), then ESCAPE the flooded cistern!',
    baseTime: 210,
    basePoints: 820,
    darkness: false,
    hints: [
      'Bell 1 = SW, Bell 2 = NW, Bell 3 = Center Island, Bell 4 = SE, Bell 5 = NE.',
      'Jump (Space) across 1-tile cistern water gaps (~) and dodge pursuing Wraiths using stealth pockets (S).',
      'Once Bell 5 rings, sprint straight to the North-East Exit before the 45s surge!'
    ],
    reward: {
      id: 'item_warden_coin',
      name: 'Warden’s Silver Coin',
      category: 'Coin',
      description: 'Heavy dungeon token struck with five silent bells.'
    },
    escapePhase: {
      duration: 45,
      message: 'CISTERN FLOOD SURGE! Leap the bridges and sprint to the North-East Exit!',
      spawnRocks: [
        { row: 6, col: 14, radius: 1.35, period: 2.5 },
        { row: 2, col: 21, radius: 1.3, period: 2.7 }
      ]
    },
    grid: [
      '############################',
      '#......~~~~......~~~~.....X#',
      '#......=BB=......=BB=......#',
      '#......~~~~......~~~~......#',
      '#..==..................==..#',
      '#..~.......SSS..........~..#',
      '#..B....................B..#',
      '#..~.......SSS..........~..#',
      '#..==..................==..#',
      '#......~~~~......~~~~......#',
      '#......=BB=......=BB=......#',
      '#......~~~~......~~~~......#',
      '#..........................#',
      '############################'
    ],
    playerStart: { row: 12, col: 3 },
    coins: [
      { row: 6, col: 13 },
      { row: 1, col: 13 },
      { row: 12, col: 24 }
    ],
    herbs: [
      { row: 12, col: 13, heal: 25, easyOnly: true },
      { row: 6, col: 16, heal: 25 }
    ],
    switches: [
      { id: 'bl1', row: 11, col: 2, orderIndex: 1, label: 'Bell I' },
      { id: 'bl2', row: 1, col: 2, orderIndex: 2, label: 'Bell II' },
      { id: 'bl3', row: 6, col: 14, orderIndex: 3, label: 'Bell III' },
      { id: 'bl4', row: 11, col: 25, orderIndex: 4, label: 'Bell IV' },
      { id: 'bl5', row: 1, col: 24, orderIndex: 5, label: 'Bell V' }
    ],
    traps: [
      { type: 'spikes', row: 6, col: 9, period: 2.3 }
    ],
    enemies: [
      { type: 'chaser', row: 6, col: 20, speed: 84, visionRadius: 200 },
      { type: 'patrol', row: 8, col: 13, waypoints: [{ row: 8, col: 7 }, { row: 8, col: 20 }], speed: 95, hardOnly: true }
    ],
    unlockRule: { type: 'switches_order' }
  },

  {
    id: 26,
    mapId: 3,
    title: 'Crypt of Reflected Flames',
    missionType: 'sanctum_trial',
    environment: 'Black marble crypt split by basalt colonnades, arcane turrets, and a violet prism beam',
    mission: 'Route the violet fortress beam across the crypt using 5 obsidian mirrors (E to rotate) to strike the North-East Vault Eye while dodging Arcane Turret fire.',
    objective: 'Orient all 5 Obsidian Mirrors so the beam strikes the Vault Eye, then exit.',
    baseTime: 205,
    basePoints: 840,
    darkness: false,
    hints: [
      'Beam enters at (7,1) going East: bounce North at (7,8) -> East at (2,8) -> South at (2,16) -> East at (10,16) -> North at (10,23) into (2,23)!',
      'Keep moving or duck behind stone pillars between turret shots.',
      'Stealth alcoves (S) hide you from the patrolling Crypt Guard.'
    ],
    reward: {
      id: 'item_obsidian_core',
      name: 'Obsidian Prism Core',
      category: 'Treasure Piece',
      description: 'Third Major Realm Artifact. Refracts dark fire into violet rays.'
    },
    grid: [
      '############################',
      '#....#................#....#',
      '#..........................#',
      '#..........................#',
      '#....#......####......#....#',
      '#...........#..#...........#',
      '#....SSS...........SSS.....#',
      '#..........................#',
      '#...........####...........#',
      '#....#................#....#',
      '#..........................#',
      '#..T....................T..#',
      '#.........................X#',
      '############################'
    ],
    playerStart: { row: 12, col: 2 },
    coins: [
      { row: 1, col: 1 },
      { row: 1, col: 26 },
      { row: 12, col: 14 }
    ],
    herbs: [
      { row: 12, col: 7, heal: 25, easyOnly: true },
      { row: 7, col: 14, heal: 25 }
    ],
    mirrorPuzzle: {
      emitter: { row: 7, col: 1, dir: 'E' },
      target: { row: 2, col: 23 },
      mirrors: [
        { id: 'f26_1', row: 7, col: 8, initial: 'backslash' },
        { id: 'f26_2', row: 2, col: 8, initial: 'backslash' },
        { id: 'f26_3', row: 2, col: 16, initial: 'slash' },
        { id: 'f26_4', row: 10, col: 16, initial: 'slash' },
        { id: 'f26_5', row: 10, col: 23, initial: 'backslash' }
      ]
    },
    traps: [
      { type: 'spikes', row: 7, col: 18, period: 2.2, hardOnly: true }
    ],
    enemies: [
      { type: 'turret', row: 4, col: 26, fireDir: 'W', firePeriod: 2.3 },
      { type: 'patrol', row: 9, col: 12, waypoints: [{ row: 9, col: 7 }, { row: 9, col: 20 }], speed: 98 }
    ],
    unlockRule: { type: 'mirrors_hit' }
  },

  {
    id: 27,
    mapId: 3,
    title: 'Council of Five Seals',
    missionType: 'sanctum_trial',
    environment: 'Circular council hall ringed by five guild pedestals, collapsing bridges, and patrolling inquisitors',
    mission: 'Read the Council Decree in the central chamber, evade the sweeping blades and guards, and align all 5 Guild Pedestals to open the North Exit.',
    objective: 'Read the Decree, set all 5 Council Pedestals correctly, and reach the North Exit.',
    baseTime: 205,
    basePoints: 860,
    darkness: false,
    hints: [
      'Council Decree: Seat I (SW) = Shield, Seat II (NW) = Raven, Seat III (N) = Crown, Seat IV (NE) = Chalice, Seat V (SE) = Dagger.',
      'Use shadow alcoves (S) and collapsing inner bridges (B) cleanly.',
      'Sprint (Shift) past patrols along the outer perimeter ring.'
    ],
    reward: {
      id: 'item_master_ring',
      name: 'Master Seal Ring',
      category: 'Ancient Artifact',
      description: 'Signet ring uniting all five guilds of the Shadow Fortress.'
    },
    grid: [
      '############################',
      '#............X.............#',
      '#..####.....###.....####...#',
      '#..#...................#...#',
      '#..#...SSS.......SSS...#...#',
      '#..........~...~...........#',
      '#......###.B...B.###.......#',
      '#......#...........#.......#',
      '#......###.#####.###.......#',
      '#..........................#',
      '#..T....................T..#',
      '#..####.............####...#',
      '#..........................#',
      '############################'
    ],
    playerStart: { row: 12, col: 13 },
    coins: [
      { row: 1, col: 2 },
      { row: 1, col: 25 },
      { row: 7, col: 13 }
    ],
    herbs: [
      { row: 12, col: 2, heal: 25, easyOnly: true },
      { row: 7, col: 10, heal: 25 }
    ],
    plaques: [
      {
        row: 7,
        col: 15,
        title: 'Council Decree',
        text: 'Seat I (SW) = Shield. Seat II (NW) = Raven. Seat III (N) = Crown. Seat IV (NE) = Chalice. Seat V (SE) = Dagger.'
      }
    ],
    pedestals: [
      { id: 'c_s1', row: 10, col: 4, options: ['Shield', 'Raven', 'Crown', 'Chalice', 'Dagger'], target: 'Shield', label: 'Seat I (SW)' },
      { id: 'c_s2', row: 3, col: 4, options: ['Shield', 'Raven', 'Crown', 'Chalice', 'Dagger'], target: 'Raven', label: 'Seat II (NW)' },
      { id: 'c_s3', row: 3, col: 13, options: ['Shield', 'Raven', 'Crown', 'Chalice', 'Dagger'], target: 'Crown', label: 'Seat III (N)' },
      { id: 'c_s4', row: 3, col: 21, options: ['Shield', 'Raven', 'Crown', 'Chalice', 'Dagger'], target: 'Chalice', label: 'Seat IV (NE)' },
      { id: 'c_s5', row: 10, col: 23, options: ['Shield', 'Raven', 'Crown', 'Chalice', 'Dagger'], target: 'Dagger', label: 'Seat V (SE)' }
    ],
    traps: [
      { type: 'spikes', row: 9, col: 13, period: 2.2 },
      { type: 'blade', row: 5, col: 5, endRow: 5, endCol: 22, speed: 112 }
    ],
    enemies: [
      { type: 'patrol', row: 9, col: 8, waypoints: [{ row: 9, col: 2 }, { row: 9, col: 25 }], speed: 100 },
      { type: 'chaser', row: 3, col: 17, speed: 84, visionRadius: 195, hardOnly: true }
    ],
    unlockRule: { type: 'pedestals_all' }
  },

  {
    id: 28,
    mapId: 3,
    title: 'Abyssal Bridge Crossing',
    missionType: 'relic_hunt',
    environment: 'Shattered stone viaducts spanning a bottomless fortress chasm under dart fire and falling rock',
    mission: 'Leap across broken abyssal bridges (~) and crumbling catwalks (B) to seize both West and East Abyss Keys, unlock the Citadel Gates, and loot the Chest.',
    objective: 'Grab both Abyss Keys, unlock both Gates, open the Chest, and reach the North-East Exit.',
    baseTime: 205,
    basePoints: 880,
    darkness: false,
    hints: [
      'Cross the lower-west collapsing bridge (or jump 1-tile chasm gaps with Space) to grab the West Abyss Key.',
      'Loop through the center sanctum island to dodge dual turrets and grab the East Key.',
      'Open the Abyssal Chest on the north bridgehead before stepping into X.'
    ],
    reward: {
      id: 'item_abyssal_key',
      name: 'Abyssal Bridge Key',
      category: 'Key',
      description: 'Cold steel key forged from meteoric iron.'
    },
    grid: [
      '############################',
      '#......~~~........~~~.....X#',
      '#......=B=........=B=......#',
      '#......~~~........~~~......#',
      '###.#####..........#####.###',
      '#...~~~..............~~~...#',
      '#...=B=.....SSS......=B=...#',
      '#...~~~..............~~~...#',
      '#..........................#',
      '#..####.....~~~~.....####..#',
      '#...........=BB=...........#',
      '#..T........~~~~........T..#',
      '#..........................#',
      '############################'
    ],
    playerStart: { row: 12, col: 13 },
    coins: [
      { row: 1, col: 2 },
      { row: 8, col: 13 },
      { row: 1, col: 23 }
    ],
    herbs: [
      { row: 12, col: 2, heal: 25, easyOnly: true },
      { row: 6, col: 15, heal: 25 }
    ],
    keys: [
      { id: 'k28_a', row: 6, col: 1, name: 'Abyss West Key' },
      { id: 'k28_b', row: 6, col: 26, name: 'Abyss East Key' }
    ],
    doors: [
      { id: 'd28_a', row: 4, col: 3, keyId: 'k28_a', label: 'West Bridge Gate' },
      { id: 'd28_b', row: 4, col: 24, keyId: 'k28_b', label: 'East Bridge Gate' }
    ],
    chests: [{ id: 'c28', row: 1, col: 13, coins: 5, containsRelic: true }],
    traps: [
      { type: 'spikes', row: 2, col: 13, period: 2.2 },
      { type: 'spikes', row: 8, col: 5, period: 2.4, hardOnly: true }
    ],
    fallingRocks: [
      { row: 8, col: 20, radius: 1.3, period: 3.3 }
    ],
    enemies: [
      { type: 'turret', row: 9, col: 1, fireDir: 'E', firePeriod: 2.2 },
      { type: 'turret', row: 9, col: 26, fireDir: 'W', firePeriod: 2.4 },
      { type: 'chaser', row: 1, col: 15, speed: 84, visionRadius: 195, hardOnly: true }
    ],
    unlockRule: { type: 'chests_all' }
  },

  {
    id: 29,
    mapId: 3,
    title: 'Sanctum Triple Lock',
    missionType: 'stealth_heist',
    environment: 'Darkened inner sanctum sealed by three ordered ritual levers, stealth passages, and patrolling Wraiths',
    mission: 'Navigate by lantern glow to pull the three Seal Levers in order (1 → 2 → 3), claim the Sovereign Key, and unlock the Sanctuary Gate.',
    objective: 'Pull the 3 Seal Levers in order (1 → 2 → 3), unlock the Door, open the Chest, and exit.',
    baseTime: 215,
    basePoints: 920,
    darkness: true,
    hints: [
      'Lever I (Crimson) = South-West, Lever II (Iron) = North-West, Lever III (Cipher) = South-East.',
      'Use shadow alcoves (S) to evade patrolling Wraiths in the lantern fog.',
      'Once all 3 levers glow, grab the Sovereign Key from the central dais to open the North-East gate.'
    ],
    reward: {
      id: 'item_sovereign_scroll',
      name: 'Sovereign Cipher Scroll',
      category: 'Secret Clue',
      description: 'Final master scroll unlocking the Grand Treasure Vault.'
    },
    grid: [
      '############################',
      '#......#..........#.......X#',
      '#......#...#####..#..####..#',
      '#......#..........#........#',
      '###..###..........#####.####',
      '#..........~~~.............#',
      '#..SSS.....=B=.....SSS.....#',
      '#..........~~~.............#',
      '#..####...........####.....#',
      '#..........................#',
      '#..T....................T..#',
      '#....###..........###......#',
      '#..........................#',
      '############################'
    ],
    playerStart: { row: 12, col: 13 },
    coins: [
      { row: 1, col: 1 },
      { row: 9, col: 25 },
      { row: 3, col: 13 }
    ],
    herbs: [
      { row: 12, col: 2, heal: 30, easyOnly: true },
      { row: 6, col: 16, heal: 25 }
    ],
    switches: [
      { id: 's29_1', row: 12, col: 1, orderIndex: 1, label: 'Crimson Seal (I)' },
      { id: 's29_2', row: 1, col: 4, orderIndex: 2, label: 'Iron Seal (II)' },
      { id: 's29_3', row: 12, col: 26, orderIndex: 3, label: 'Cipher Seal (III)' }
    ],
    keys: [{ id: 'k29_sov', row: 6, col: 13, name: 'Sovereign Vault Key' }],
    doors: [{ id: 'd29', row: 4, col: 23, keyId: 'k29_sov', label: 'Sanctuary Door' }],
    chests: [{ id: 'c29', row: 1, col: 21, coins: 5, containsRelic: true }],
    traps: [
      { type: 'blade', row: 9, col: 3, endRow: 9, endCol: 24, speed: 122 },
      { type: 'spikes', row: 3, col: 11, period: 2.1 }
    ],
    enemies: [
      { type: 'chaser', row: 6, col: 22, speed: 86, visionRadius: 205 },
      { type: 'patrol', row: 3, col: 13, waypoints: [{ row: 3, col: 9 }, { row: 3, col: 16 }], speed: 98, hardOnly: true }
    ],
    unlockRule: { type: 'combo_all' }
  },

  {
    id: 30,
    mapId: 3,
    title: 'The Lost Mystery Vault',
    missionType: 'escape',
    environment: 'The innermost Golden Sovereign Chamber — Grand Finale & Fortress Collapse Escape',
    mission: 'The ultimate trial! Push the Realm Block onto P, align the 2 East Prism Mirrors, throw both Crown Levers, and open the Grand Treasure Chest—then survive the Vault Collapse!',
    objective: 'Solve all 3 Vault Mechanisms, claim the Sovereign Crown, and ESCAPE the collapsing fortress!',
    baseTime: 260,
    basePoints: 1200,
    darkness: false,
    hints: [
      'West Wing: Push the stone block onto P and throw the West Crown Lever.',
      'East Wing: Rotate the 2 mirrors so the beam travels East (row 3) -> South (col 25) -> West into (8, 19), then throw the East Crown Lever.',
      'Claiming the Grand Chest triggers a 55-second Sovereign Vault collapse—dash to the North Exit!'
    ],
    reward: {
      id: 'item_lost_mystery_crown',
      name: 'Crown of the Lost Mystery',
      category: 'Treasure Piece',
      description: 'The legendary golden artifact united across Jungle, Desert, and Shadow Fortress.'
    },
    escapePhase: {
      duration: 55,
      message: 'THE FORTRESS IS COLLAPSING! Sprint through falling rubble to the Golden Portal!',
      spawnRocks: [
        { row: 5, col: 14, radius: 1.45, period: 2.3 },
        { row: 9, col: 8, radius: 1.4, period: 2.5 },
        { row: 9, col: 21, radius: 1.4, period: 2.5 },
        { row: 3, col: 14, radius: 1.35, period: 2.6 }
      ]
    },
    grid: [
      '##############################',
      '#.............X..............#',
      '#..####................####..#',
      '#............................#',
      '#..P.........................#',
      '#.......####....####.........#',
      '#............~~..............#',
      '#..SSS.......BB.......SSS....#',
      '#............~~..............#',
      '#............................#',
      '#..####................####..#',
      '#...T....................T...#',
      '#............................#',
      '#............................#',
      '##############################'
    ],
    playerStart: { row: 13, col: 14 },
    coins: [
      { row: 1, col: 1 },
      { row: 1, col: 28 },
      { row: 12, col: 2 },
      { row: 12, col: 27 }
    ],
    herbs: [
      { row: 13, col: 3, heal: 30, easyOnly: true },
      { row: 13, col: 26, heal: 30, easyOnly: true },
      { row: 6, col: 10, heal: 30 }
    ],
    pushBlocks: [{ id: 'b30', row: 9, col: 4 }],
    switches: [
      { id: 'sw30_w', row: 6, col: 1, label: 'West Crown Lever' },
      { id: 'sw30_e', row: 6, col: 28, label: 'East Crown Lever' }
    ],
    mirrorPuzzle: {
      emitter: { row: 3, col: 18, dir: 'E' },
      target: { row: 8, col: 19 },
      mirrors: [
        { id: 'm30_1', row: 3, col: 25, initial: 'slash' },
        { id: 'm30_2', row: 8, col: 25, initial: 'backslash' }
      ]
    },
    chests: [{ id: 'c30', row: 2, col: 14, coins: 10, containsRelic: true, isGrandChest: true }],
    traps: [
      { type: 'blade', row: 11, col: 5, endRow: 11, endCol: 24, speed: 124 },
      { type: 'spikes', row: 4, col: 14, period: 2.1 }
    ],
    fallingRocks: [
      { row: 9, col: 14, radius: 1.3, period: 3.5 }
    ],
    enemies: [
      { type: 'patrol', row: 9, col: 14, waypoints: [{ row: 9, col: 9 }, { row: 9, col: 20 }], speed: 104 },
      { type: 'chaser', row: 3, col: 8, speed: 88, visionRadius: 210, hardOnly: true },
      { type: 'turret', row: 1, col: 2, fireDir: 'S', firePeriod: 2.5, hardOnly: true }
    ],
    unlockRule: { type: 'combo_all' }
  }
];

export function getLevelById(id) {
  return LEVELS.find((lvl) => lvl.id === Number(id)) || null;
}

export function getLevelsByMap(mapId) {
  return LEVELS.filter((lvl) => lvl.mapId === Number(mapId));
}
