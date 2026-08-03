export const buildingHotspots = [
  {
    id: "cantilever",
    materialRole: "MAT_A01_LIMESTONE_LIGHT",
    position: [-3.8, 4.8, 2.7],
  },
  {
    id: "atrium",
    materialRole: "MAT_A01_VEGETATION_SILVER",
    position: [1.1, 4.2, 0.4],
  },
  {
    id: "glazing",
    materialRole: "MAT_A01_GLASS_SMOKE",
    position: [-5.8, 3.1, 3.5],
  },
  {
    id: "facade",
    materialRole: "MAT_A01_LIMESTONE_LIGHT",
    position: [4.8, 4.5, 1.4],
  },
  {
    id: "envelope",
    materialRole: "MAT_A01_LANDSCAPE_DARK",
    position: [6.6, 2.4, 2.1],
  },
] as const;

export type Hotspot = (typeof buildingHotspots)[number];
export type HotspotId = Hotspot["id"];

export function getBuildingHotspot(id: HotspotId) {
  return buildingHotspots.find((hotspot) => hotspot.id === id);
}
