export const assetBudgets = {
  ultra: {
    bytes: 20 * 1024 * 1024,
    drawCalls: 40,
    gpuBytes: 8 * 1024 * 1024,
    textures: 40,
    triangles: 320_000,
  },
};

export const assetRequirements = {
  contentHash: "a5300a60",
  maxNativeTextureDimension: 4096,
  textureMimeType: "image/ktx2",
};

export const materialDefinitions = {
  limestone: {
    name: "MAT_A01_LIMESTONE_LIGHT",
    color: "#c8c1b2",
    roughness: 0.88,
    metalness: 0,
  },
  charcoal: {
    name: "MAT_A01_CHARCOAL_CONCRETE",
    color: "#242a28",
    roughness: 0.9,
    metalness: 0,
  },
  glass: {
    name: "MAT_A01_GLASS_SMOKE",
    color: "#29414d",
    roughness: 0.16,
    metalness: 0.18,
    alpha: 0.72,
  },
  metal: {
    name: "MAT_A01_METAL_GRAPHITE",
    color: "#222626",
    roughness: 0.36,
    metalness: 0.78,
  },
  timber: {
    name: "MAT_A01_TIMBER_CHARRED",
    color: "#513222",
    roughness: 0.8,
    metalness: 0,
  },
  landscape: {
    name: "MAT_A01_LANDSCAPE_DARK",
    color: "#171b18",
    roughness: 0.98,
    metalness: 0,
  },
  vegetation: {
    name: "MAT_A01_VEGETATION_SILVER",
    color: "#788073",
    roughness: 1,
    metalness: 0,
  },
  emissive: {
    name: "MAT_A01_INTERIOR_WARM",
    color: "#6e4933",
    emissive: "#d99055",
    roughness: 0.52,
    metalness: 0.05,
  },
  water: {
    name: "MAT_A01_WATER_DARK",
    color: "#13272d",
    roughness: 0.08,
    metalness: 0.34,
    alpha: 0.86,
  },
};

export const meshNames = {
  limestone: "MESH_A01_STRUCTURE_LIMESTONE",
  charcoal: "MESH_A01_STRUCTURE_CHARCOAL",
  glass: "MESH_A01_GLAZING",
  metal: "MESH_A01_METALWORK",
  timber: "MESH_A01_TIMBER",
  landscape: "MESH_A01_LANDSCAPE",
  vegetation: "MESH_A01_VEGETATION",
  emissive: "MESH_A01_EMISSIVE",
  water: "MESH_A01_WATER",
};

export const requiredMaterialRoles = [
  materialDefinitions.limestone.name,
  materialDefinitions.glass.name,
  materialDefinitions.metal.name,
  materialDefinitions.timber.name,
  materialDefinitions.landscape.name,
  materialDefinitions.vegetation.name,
  materialDefinitions.emissive.name,
  materialDefinitions.water.name,
];

export const modelPaths = {
  ultra: "public/models/atrium-01/atrium-01-ultra-a5300a60.glb",
};
