export interface FloorplanRoom {
  id: string;
  name: string;
  level: "Ground Level" | "Upper Level" | "Pavilion";
  dimensions: string;
  areaSqFt: number;
  material: string;
  description: string;
  coords3d: [number, number, number];
}

export interface PropertyRecord {
  id: number;
  slug: string;
  code: string;
  name: string;
  tagline: string;
  location: string;
  zone: "Cliffside West" | "Cove South" | "Ridge Panoramic" | "Peninsula Point";
  price: number;
  priceFormatted: string;
  livingAreaSqFt: number;
  lotAcres: number;
  bedrooms: number;
  bathrooms: number;
  terraceSqFt: number;
  poolLengthFt: number;
  orientation: string;
  elevationFt: number;
  status: "Available" | "Reserved" | "Private Release";
  featured: boolean;
  yearBuilt: number;
  architect: string;
  energyRating: string;
  estimatedRentalYieldPct: number;
  hoaAnnual: number;
  heroImage: string;
  gallery: string[];
  blueprintSummary: string;
  floorplanRooms: FloorplanRoom[];
  highlights: string[];
  coordinates: { x: number; y: number; lat: string; lng: string };
}

export interface EventRecord {
  id: number;
  title: string;
  subtitle: string;
  eventDate: string;
  location: string;
  capacity: number;
  spotsRemaining: number;
  category: string;
  description: string;
  image: string;
}

export const INITIAL_PROPERTIES: Omit<PropertyRecord, "id">[] = [
  {
    slug: "villa-07-horizon",
    code: "VILLA 07",
    name: "Villa 07 — Horizon Monolith",
    tagline: "YOUR ODYSSEY ENDS AT THE HORIZON.",
    location: "Cap d'Auren West Cliff",
    zone: "Cliffside West",
    price: 14800000,
    priceFormatted: "$14,800,000",
    livingAreaSqFt: 6840,
    lotAcres: 0.92,
    bedrooms: 5,
    bathrooms: 6.5,
    terraceSqFt: 2450,
    poolLengthFt: 68,
    orientation: "South-West",
    elevationFt: 142,
    status: "Available",
    featured: true,
    yearBuilt: 2026,
    architect: "Atelier Auren & Studio Soren",
    energyRating: "Net-Zero LEED Platinum",
    estimatedRentalYieldPct: 5.4,
    hoaAnnual: 28400,
    heroImage: "/images/hero-blueprint-villa.jpg",
    gallery: [
      "/images/hero-blueprint-villa.jpg",
      "/images/interior-living-ocean.jpg",
      "/images/pool-sunset.jpg",
      "/images/pool-midnight.jpg",
      "/images/villa-cantilever.jpg",
    ],
    blueprintSummary:
      "Two interlocking Roman travertine cantilevers suspended 142 ft above the Mediterranean shelf, centered around an acoustic sky-lit atrium and a 68-foot zero-edge saltwater infinity pool.",
    floorplanRooms: [
      {
        id: "great-salon",
        name: "Double-Height Sea Salon",
        level: "Ground Level",
        dimensions: "44' × 26'",
        areaSqFt: 1144,
        material: "Honed Roman Navona Travertine & Bronze Glazing",
        description:
          "Motorized 18-foot Sky-Frame pocket glass walls vanish completely into stone reveals, erasing the boundary between hearth and horizon.",
        coords3d: [0, 0.7, 0.4],
      },
      {
        id: "infinity-terrace",
        name: "Cantilevered Infinity Pool & Deck",
        level: "Ground Level",
        dimensions: "68' × 18'",
        areaSqFt: 1224,
        material: "Flamed Limestone Coping & Recessed Amber LED Ribbon",
        description:
          "Heated mineralized saltwater basin projecting 14 feet over the limestone cliff face with integrated sunset lounge plinths.",
        coords3d: [1.3, 0.2, 1.5],
      },
      {
        id: "culinary-atelier",
        name: "Sculptural Culinary Atelier",
        level: "Ground Level",
        dimensions: "28' × 20'",
        areaSqFt: 560,
        material: "Brushed Pietra Grey Marble & Smoked European Oak",
        description:
          "Monolithic stone island with concealed Gaggenau 400 series suite and secondary service scullery.",
        coords3d: [-1.5, 0.7, -0.3],
      },
      {
        id: "primary-suite",
        name: "Horizon Primary Suite",
        level: "Upper Level",
        dimensions: "36' × 22'",
        areaSqFt: 792,
        material: "Raw Travertine & Wide-Plank Bleached Oak",
        description:
          "Corner-free structural glazing frames 270° unobstructed ocean panoramas, anchored by a monolithic stone bath sanctuary.",
        coords3d: [-0.9, 1.85, 0.3],
      },
      {
        id: "wellness-vault",
        name: "Subterranean Spa & Wine Vault",
        level: "Pavilion",
        dimensions: "38' × 18'",
        areaSqFt: 684,
        material: "Carved Coastal Basalt & Climate-Controlled Bronze Racking",
        description:
          "600-bottle cellar, cedar sauna, cold-plunge stone basin, and acoustic private cinema.",
        coords3d: [1.1, 1.85, -0.7],
      },
    ],
    highlights: [
      "Motorized pocket Sky-Frame glazing spanning 48 linear feet",
      "Geothermal radiant floor cooling & solar-tile roof array",
      "Biometric private elevator linking subterranean garage to sky deck",
      "Acoustic double-height gallery with linear bronze fireplace",
    ],
    coordinates: { x: 24, y: 42, lat: "43.5492° N", lng: "7.1218° E" },
  },
  {
    slug: "villa-01-solstice",
    code: "VILLA 01",
    name: "Villa 01 — Solstice Sanctuary",
    tagline: "LIGHT CARVED INTO LIMESTONE.",
    location: "Peninsula Point East",
    zone: "Peninsula Point",
    price: 16900000,
    priceFormatted: "$16,900,000",
    livingAreaSqFt: 7420,
    lotAcres: 1.15,
    bedrooms: 6,
    bathrooms: 7.5,
    terraceSqFt: 2980,
    poolLengthFt: 78,
    orientation: "South",
    elevationFt: 118,
    status: "Available",
    featured: true,
    yearBuilt: 2026,
    architect: "Atelier Auren",
    energyRating: "Net-Zero LEED Platinum",
    estimatedRentalYieldPct: 5.8,
    hoaAnnual: 31200,
    heroImage: "/images/villa-cantilever.jpg",
    gallery: [
      "/images/villa-cantilever.jpg",
      "/images/pool-sunset.jpg",
      "/images/interior-living-ocean.jpg",
      "/images/villa-courtyard.jpg",
    ],
    blueprintSummary:
      "Corner peninsula estate boasting 290° open sea exposure, a private tender mooring platform below the cliff, and twin reflective water courtyards.",
    floorplanRooms: [
      {
        id: "solstice-atrium",
        name: "Solar Oculus Atrium",
        level: "Ground Level",
        dimensions: "40' × 28'",
        areaSqFt: 1120,
        material: "Hand-Chiseled Jura Limestone",
        description:
          "Calibrated ceiling apertures trace the Mediterranean sun arc across travertine walls throughout the day.",
        coords3d: [0, 0.7, 0.4],
      },
      {
        id: "peninsula-pool",
        name: "78-ft Wrap-Around Horizon Pool",
        level: "Ground Level",
        dimensions: "78' × 20'",
        areaSqFt: 1560,
        material: "Dark Basalt Pebble Interior",
        description:
          "Twin zero-edge spills align seamlessly with the eastern sunrise and southern sea ridge.",
        coords3d: [1.3, 0.2, 1.5],
      },
      {
        id: "master-wing",
        name: "Peninsula Master Wing",
        level: "Upper Level",
        dimensions: "42' × 24'",
        areaSqFt: 1008,
        material: "Travertine & Unlacquered Brass",
        description:
          "Private wrap-around morning terrace with cantilevered outdoor rain shower.",
        coords3d: [-0.9, 1.85, 0.3],
      },
    ],
    highlights: [
      "Private limestone stair access to sheltered yacht mooring cove",
      "290-degree peninsula exposure from sunrise to twilight",
      "Autonomous solar-tracking architectural bronze louvers",
      "Separate 2-bedroom architectural guest pavilion",
    ],
    coordinates: { x: 76, y: 66, lat: "43.5471° N", lng: "7.1294° E" },
  },
  {
    slug: "villa-02-courtyard",
    code: "VILLA 02",
    name: "Villa 02 — Atrium Residence",
    tagline: "STILLNESS AROUND AN ANCIENT OLIVE.",
    location: "Cove South Terrace",
    zone: "Cove South",
    price: 11400000,
    priceFormatted: "$11,400,000",
    livingAreaSqFt: 5480,
    lotAcres: 0.78,
    bedrooms: 4,
    bathrooms: 5,
    terraceSqFt: 1920,
    poolLengthFt: 54,
    orientation: "South-East",
    elevationFt: 96,
    status: "Available",
    featured: true,
    yearBuilt: 2025,
    architect: "Studio Soren",
    energyRating: "Passive House Certified",
    estimatedRentalYieldPct: 5.1,
    hoaAnnual: 24000,
    heroImage: "/images/villa-courtyard.jpg",
    gallery: [
      "/images/villa-courtyard.jpg",
      "/images/interior-living-ocean.jpg",
      "/images/villa-suite.jpg",
      "/images/pool-sunset.jpg",
    ],
    blueprintSummary:
      "Organized around a serene 300-year-old olive courtyard with shallow thermal reflection pools, dappled pergola shadows, and sheltered cove breezes.",
    floorplanRooms: [
      {
        id: "olive-cloister",
        name: "Olive & Mirror Courtyard",
        level: "Ground Level",
        dimensions: "36' × 32'",
        areaSqFt: 1152,
        material: "Sandblasted Limestone & Acoustic Timber Louvers",
        description:
          "Central sanctuary drawing cool evaporative mist across the interior living wing.",
        coords3d: [0, 0.7, 0.4],
      },
      {
        id: "cove-terrace",
        name: "Cove Infinity Deck",
        level: "Ground Level",
        dimensions: "54' × 16'",
        areaSqFt: 864,
        material: "Vein-Cut Travertine",
        description:
          "Sunken fire conversation pit integrated cleanly into the limestone terrace plane.",
        coords3d: [1.3, 0.2, 1.5],
      },
    ],
    highlights: [
      "300-year-old sculptural olive courtyard centerpiece",
      "Cross-ventilation passive thermal chimney architecture",
      "Direct landscaped trail to private beach pavilion",
      "Turnkey bespoke furniture collection by Belgian artisans",
    ],
    coordinates: { x: 52, y: 74, lat: "43.5480° N", lng: "7.1251° E" },
  },
  {
    slug: "villa-03-vesper",
    code: "VILLA 03",
    name: "Villa 03 — Vesper Pavilion",
    tagline: "DESIGNED FOR THE GOLDEN HOUR.",
    location: "Cliffside West Promontory",
    zone: "Cliffside West",
    price: 13250000,
    priceFormatted: "$13,250,000",
    livingAreaSqFt: 6150,
    lotAcres: 0.85,
    bedrooms: 5,
    bathrooms: 5.5,
    terraceSqFt: 2210,
    poolLengthFt: 62,
    orientation: "West",
    elevationFt: 155,
    status: "Available",
    featured: true,
    yearBuilt: 2026,
    architect: "Atelier Auren",
    energyRating: "Net-Zero LEED Gold",
    estimatedRentalYieldPct: 5.3,
    hoaAnnual: 26800,
    heroImage: "/images/pool-sunset.jpg",
    gallery: [
      "/images/pool-sunset.jpg",
      "/images/pool-midnight.jpg",
      "/images/villa-suite.jpg",
      "/images/villa-pavilion.jpg",
    ],
    blueprintSummary:
      "Oriented precisely toward the summer solstice sunset vector, featuring curved stone retaining gardens traced by warm architectural edge lighting.",
    floorplanRooms: [
      {
        id: "vesper-deck",
        name: "Curved Light-Path Terrace",
        level: "Ground Level",
        dimensions: "62' × 20'",
        areaSqFt: 1240,
        material: "Curved Honed Travertine & Continuous Amber LED Cove",
        description:
          "Illuminated pathway curves fluidly around wild rosemary beds to the cantilevered pool lip.",
        coords3d: [1.3, 0.2, 1.5],
      },
      {
        id: "sunset-suite",
        name: "West Sunset Suite",
        level: "Upper Level",
        dimensions: "34' × 21'",
        areaSqFt: 714,
        material: "Warm Limestone & Linen Wall Paneling",
        description:
          "Full-height motorized blackout linen louvers and unobstructed sunset terrace.",
        coords3d: [-0.9, 1.85, 0.3],
      },
    ],
    highlights: [
      "Signature curved stone terrace with recessed dusk-to-midnight light path",
      "155 ft cliff elevation capturing sweeping western sunsets",
      "Outdoor travertine summer kitchen and teppanyaki pavilion",
      "Acoustic home recording & cinema lounge",
    ],
    coordinates: { x: 18, y: 58, lat: "43.5488° N", lng: "7.1199° E" },
  },
  {
    slug: "villa-04-nocturne",
    code: "VILLA 04",
    name: "Villa 04 — Nocturne Cliff",
    tagline: "ARCHITECTURE THAT GLOWS AFTER DUSK.",
    location: "Ridge Panoramic Crest",
    zone: "Ridge Panoramic",
    price: 15600000,
    priceFormatted: "$15,600,000",
    livingAreaSqFt: 7050,
    lotAcres: 0.98,
    bedrooms: 5,
    bathrooms: 6.5,
    terraceSqFt: 2640,
    poolLengthFt: 72,
    orientation: "South-West",
    elevationFt: 192,
    status: "Reserved",
    featured: false,
    yearBuilt: 2026,
    architect: "Atelier Auren & Studio Soren",
    energyRating: "Net-Zero LEED Platinum",
    estimatedRentalYieldPct: 5.5,
    hoaAnnual: 29500,
    heroImage: "/images/pool-midnight.jpg",
    gallery: [
      "/images/pool-midnight.jpg",
      "/images/villa-pavilion.jpg",
      "/images/interior-living-ocean.jpg",
      "/images/villa-cantilever.jpg",
    ],
    blueprintSummary:
      "Elevated crest residence engineered with circadian astronomical lighting scenes and a carved subterranean basalt thermal hammam.",
    floorplanRooms: [
      {
        id: "nocturne-pool",
        name: "Circadian Illuminated Pool",
        level: "Ground Level",
        dimensions: "72' × 18'",
        areaSqFt: 1296,
        material: "Sunken Limestone Steps & Fiber-Optic Starlight Finish",
        description:
          "Steps glow softly in warm 2200K tungsten light synchronized to coastal twilight.",
        coords3d: [1.3, 0.2, 1.5],
      },
      {
        id: "basalt-spa",
        name: "Subterranean Hammam & Cellar",
        level: "Pavilion",
        dimensions: "40' × 20'",
        areaSqFt: 800,
        material: "Carved Travertine & Aged Marine Bronze",
        description:
          "Heated indoor vitality pool, steam room, and private sommelier tasting room.",
        coords3d: [1.1, 1.85, -0.7],
      },
    ],
    highlights: [
      "Highest ridge vantage point at 192 ft above sea level",
      "Astronomical Lutron HomeWorks circadian lighting architecture",
      "Subterranean 800 sq ft thermal hammam & lap sanctuary",
      "4-car subterranean collector gallery with turntable",
    ],
    coordinates: { x: 46, y: 26, lat: "43.5509° N", lng: "7.1243° E" },
  },
  {
    slug: "villa-05-caldera",
    code: "VILLA 05",
    name: "Villa 05 — Aether Residence",
    tagline: "WEIGHTLESS GLASS OVER AZURE STONE.",
    location: "Ridge Panoramic East",
    zone: "Ridge Panoramic",
    price: 12400000,
    priceFormatted: "$12,400,000",
    livingAreaSqFt: 5890,
    lotAcres: 0.81,
    bedrooms: 4,
    bathrooms: 5.5,
    terraceSqFt: 2050,
    poolLengthFt: 60,
    orientation: "South",
    elevationFt: 178,
    status: "Available",
    featured: false,
    yearBuilt: 2025,
    architect: "Studio Soren",
    energyRating: "LEED Platinum",
    estimatedRentalYieldPct: 5.2,
    hoaAnnual: 25200,
    heroImage: "/images/villa-suite.jpg",
    gallery: [
      "/images/villa-suite.jpg",
      "/images/interior-living-ocean.jpg",
      "/images/villa-courtyard.jpg",
      "/images/pool-sunset.jpg",
    ],
    blueprintSummary:
      "Minimalist horizontal pavilion celebrating uninterrupted glass spans, cantilevered sleeping suites, and pure travertine geometry.",
    floorplanRooms: [
      {
        id: "sky-bedroom",
        name: "Floating Horizon Bedroom",
        level: "Upper Level",
        dimensions: "35' × 22'",
        areaSqFt: 770,
        material: "Bleached Oak & Fluted Travertine",
        description:
          "Frameless corner glazing opens onto a wrap-around morning terrace suspended above the vineyard.",
        coords3d: [-0.9, 1.85, 0.3],
      },
    ],
    highlights: [
      "Frameless structural corner glass across all primary suites",
      "Overlooks private estate vineyard and limestone ridge",
      "Integrated rainwater harvesting & greywater botanical irrigation",
      "Private rooftop astronomical observation terrace",
    ],
    coordinates: { x: 63, y: 31, lat: "43.5502° N", lng: "7.1270° E" },
  },
  {
    slug: "villa-06-thermae",
    code: "VILLA 06",
    name: "Villa 06 — Thermae House",
    tagline: "CARVED FOR PRIVATE RESTORATION.",
    location: "Cove South Sanctuary",
    zone: "Cove South",
    price: 13900000,
    priceFormatted: "$13,900,000",
    livingAreaSqFt: 6420,
    lotAcres: 0.89,
    bedrooms: 5,
    bathrooms: 6,
    terraceSqFt: 2300,
    poolLengthFt: 65,
    orientation: "South-West",
    elevationFt: 108,
    status: "Available",
    featured: false,
    yearBuilt: 2026,
    architect: "Atelier Auren",
    energyRating: "Net-Zero LEED Platinum",
    estimatedRentalYieldPct: 5.6,
    hoaAnnual: 27400,
    heroImage: "/images/villa-pavilion.jpg",
    gallery: [
      "/images/villa-pavilion.jpg",
      "/images/pool-midnight.jpg",
      "/images/villa-courtyard.jpg",
      "/images/villa-cantilever.jpg",
    ],
    blueprintSummary:
      "Conceived as a private architectural wellness sanctuary uniting indoor geothermal vitality pools with cliffside outdoor living.",
    floorplanRooms: [
      {
        id: "thermal-cavern",
        name: "Honed Travertine Thermal Pool",
        level: "Pavilion",
        dimensions: "46' × 22'",
        areaSqFt: 1012,
        material: "Monolithic Stone Plinths & Indirect Amber Coves",
        description:
          "Continuous year-round heated indoor-outdoor swim channel flowing beneath bronze louvers.",
        coords3d: [1.1, 1.85, -0.7],
      },
    ],
    highlights: [
      "Swim-through indoor-to-outdoor thermal travertine pool channel",
      "Private cryo-chamber, infrared sauna, and treatment suite",
      "500-bottle subterranean stone cellar",
      "Acoustic privacy rated to NC-18 museum standards",
    ],
    coordinates: { x: 38, y: 63, lat: "43.5482° N", lng: "7.1232° E" },
  },
  {
    slug: "villa-08-apex",
    code: "VILLA 08",
    name: "Villa 08 — Apex Crown",
    tagline: "THE PINNACLE OF THE PENINSULA.",
    location: "Peninsula Headland Crown",
    zone: "Peninsula Point",
    price: 19500000,
    priceFormatted: "$19,500,000",
    livingAreaSqFt: 8650,
    lotAcres: 1.42,
    bedrooms: 6,
    bathrooms: 8,
    terraceSqFt: 3600,
    poolLengthFt: 85,
    orientation: "360° Horizon",
    elevationFt: 204,
    status: "Private Release",
    featured: true,
    yearBuilt: 2026,
    architect: "Atelier Auren Principal Collection",
    energyRating: "Net-Zero Autonomous",
    estimatedRentalYieldPct: 6.1,
    hoaAnnual: 38000,
    heroImage: "/images/interior-living-ocean.jpg",
    gallery: [
      "/images/interior-living-ocean.jpg",
      "/images/villa-cantilever.jpg",
      "/images/pool-sunset.jpg",
      "/images/pool-midnight.jpg",
    ],
    blueprintSummary:
      "Flagship 8,650 sq ft sovereign headland estate featuring a private helipad approach lane, 85-ft cantilevered horizon pool, and dual guest houses.",
    floorplanRooms: [
      {
        id: "apex-gallery",
        name: "Monumental Horizon Gallery",
        level: "Ground Level",
        dimensions: "52' × 30'",
        areaSqFt: 1560,
        material: "Book-Matched Roman Travertine",
        description:
          "Museum-grade climate-controlled art walls paired with 22-foot acoustic glass frontage.",
        coords3d: [0, 0.7, 0.4],
      },
      {
        id: "apex-pool",
        name: "85-ft Sovereign Infinity Pool",
        level: "Ground Level",
        dimensions: "85' × 22'",
        areaSqFt: 1870,
        material: "Flamed Limestone & Bronze Overflow Weir",
        description:
          "Dramatic 20-foot structural cantilever suspending crystal water above the cliff breakers.",
        coords3d: [1.3, 0.2, 1.5],
      },
    ],
    highlights: [
      "Flagship 1.42-acre sovereign headland plot with private arrival gate",
      "85-ft structural cantilever infinity lap pool",
      "Dedicated staff quarters + separate dual-suite guest house",
      "Direct priority pad access to Auren Helipad & Marina Yacht Slip",
    ],
    coordinates: { x: 82, y: 44, lat: "43.5495° N", lng: "7.1312° E" },
  },
];

export const INITIAL_EVENTS: Omit<EventRecord, "id">[] = [
  {
    title: "Twilight Architectural Walkthrough — Villa 07",
    subtitle: "Private Golden-Hour to Midnight Lighting Demonstration",
    eventDate: "December 18, 2026 · 17:30 CET",
    location: "Cap d'Auren West Cliff · Villa 07",
    capacity: 14,
    spotsRemaining: 5,
    category: "Private Viewing",
    description:
      "Experience the circadian transition from golden sunset across the Mediterranean horizon to the illuminated curved amber stone paths at Villa 07, hosted by lead architect Soren Lindqvist.",
    image: "/images/pool-midnight.jpg",
  },
  {
    title: "Roman Travertine & Acoustic Glass Material Salon",
    subtitle: "Interactive Craftsmanship & Engineering Preview",
    eventDate: "January 09, 2027 · 15:00 CET",
    location: "Auren Arrival Pavilion",
    capacity: 20,
    spotsRemaining: 9,
    category: "Architecture Salon",
    description:
      "Inspect full-scale motorized Sky-Frame window sections, hand-finished Navona travertine samples, and geothermal passive climate telemetry with our engineering directors.",
    image: "/images/villa-courtyard.jpg",
  },
  {
    title: "Peninsula Headland Helicopter & Yacht Preview",
    subtitle: "VIP Collector Inspection — Villa 01 & Villa 08",
    eventDate: "January 24, 2027 · 11:00 CET",
    location: "Auren Private Helipad & Cove Marina",
    capacity: 8,
    spotsRemaining: 3,
    category: "VIP Collector",
    description:
      "Private aerial survey of the entire peninsula masterplan followed by tender boarding and champagne luncheon aboard the Auren 68' architectural cruiser.",
    image: "/images/villa-cantilever.jpg",
  },
];
