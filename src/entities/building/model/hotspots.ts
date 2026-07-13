export const buildingHotspots = [
  {
    id: "cantilever",
    title: "Консольный объём",
    description:
      "Верхний жилой блок вынесен над входной группой и формирует глубокую защищённую террасу.",
    fact: "6,8 м",
    factLabel: "максимальный вынос",
    materialRole: "MAT_A01_LIMESTONE_LIGHT",
    position: [-3.8, 4.8, 2.7],
  },
  {
    id: "atrium",
    title: "Внутренний атриум",
    description:
      "Центральный сад связывает приватные помещения и приносит естественный свет в глубину дома.",
    fact: "92 м²",
    factLabel: "площадь сада",
    materialRole: "MAT_A01_VEGETATION_SILVER",
    position: [1.1, 4.2, 0.4],
  },
  {
    id: "glazing",
    title: "Панорамное остекление",
    description:
      "Стеклянный контур раскрывает основные пространства к ландшафту и сохраняет приватность двора.",
    fact: "4,4 м",
    factLabel: "высота витража",
    materialRole: "MAT_A01_GLASS_SMOKE",
    position: [-5.8, 3.1, 3.5],
  },
  {
    id: "facade",
    title: "Фасадный материал",
    description:
      "Светлый известняк подчёркивает монолитность верхнего объёма и мягко отражает вечерний свет.",
    fact: "3",
    factLabel: "варианта отделки",
    materialRole: "MAT_A01_LIMESTONE_LIGHT",
    position: [4.8, 4.5, 1.4],
  },
  {
    id: "envelope",
    title: "Энергоэффективный контур",
    description:
      "Компактная оболочка, глубокие свесы и регулируемое остекление сокращают сезонные теплопотери.",
    fact: "A+",
    factLabel: "целевой класс",
    materialRole: "MAT_A01_LANDSCAPE_DARK",
    position: [6.6, 2.4, 2.1],
  },
] as const;

export type Hotspot = (typeof buildingHotspots)[number];
export type HotspotId = Hotspot["id"];

export function getBuildingHotspot(id: HotspotId) {
  return buildingHotspots.find((hotspot) => hotspot.id === id);
}
