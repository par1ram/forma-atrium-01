export const facadeOptions = [
  "light-limestone",
  "charred-timber",
  "graphite-metal",
] as const;
export const glazingOptions = [
  "standard",
  "panoramic",
  "solar-control",
] as const;
export const packageOptions = ["shell", "comfort", "signature"] as const;

export type FacadeOption = (typeof facadeOptions)[number];
export type GlazingOption = (typeof glazingOptions)[number];
export type PackageOption = (typeof packageOptions)[number];
export interface Configuration {
  facade: FacadeOption;
  glazing: GlazingOption;
  package: PackageOption;
}

export const defaultConfiguration: Configuration = {
  facade: "light-limestone",
  glazing: "standard",
  package: "comfort",
};

export const configurationOptions = {
  facade: [
    {
      value: "light-limestone",
      label: "Light Limestone",
      description: "Светлый известняк с мягким матовым отражением.",
      color: "#c8c1b2",
    },
    {
      value: "charred-timber",
      label: "Charred Timber",
      description: "Обожжённое дерево с глубокой тёмной фактурой.",
      color: "#3b2921",
    },
    {
      value: "graphite-metal",
      label: "Graphite Metal",
      description: "Графитовый металл с контролируемым блеском.",
      color: "#343a3b",
    },
  ],
  glazing: [
    {
      value: "standard",
      label: "Standard",
      description: "Сбалансированное остекление основных пространств.",
    },
    {
      value: "panoramic",
      label: "Panoramic",
      description: "Увеличенная площадь витражей и раскрытие к ландшафту.",
    },
    {
      value: "solar-control",
      label: "Solar Control",
      description: "Солнцезащитное покрытие для жаркого климата.",
    },
  ],
  package: [
    {
      value: "shell",
      label: "Shell",
      description: "Архитектурная оболочка и базовая инженерная подготовка.",
    },
    {
      value: "comfort",
      label: "Comfort",
      description: "Полный жилой контур и основной интерьерный пакет.",
    },
    {
      value: "signature",
      label: "Signature",
      description: "Индивидуальные детали, мебель и расширенная инженерия.",
    },
  ],
} as const;

export function normalizeConfiguration(
  configuration: Configuration,
): Configuration {
  if (
    configuration.package === "shell" &&
    configuration.glazing === "panoramic"
  ) {
    return { ...configuration, glazing: "standard" };
  }

  return configuration;
}

export function parseConfiguration(
  input: unknown,
): Configuration {
  if (!input || typeof input !== "object") {
    return defaultConfiguration;
  }

  const candidate = input as Record<string, unknown>;
  const facade = facadeOptions.find(
    (option) => option === candidate.facade,
  );
  const glazing = glazingOptions.find(
    (option) => option === candidate.glazing,
  );
  const packageOption = packageOptions.find(
    (option) => option === candidate.package,
  );

  return facade && glazing && packageOption
    ? normalizeConfiguration({
        facade,
        glazing,
        package: packageOption,
      })
    : defaultConfiguration;
}

export function configurationFromSearchParams(
  params: URLSearchParams,
): Configuration {
  return parseConfiguration({
    facade: params.get("facade") ?? defaultConfiguration.facade,
    glazing: params.get("glazing") ?? defaultConfiguration.glazing,
    package: params.get("package") ?? defaultConfiguration.package,
  });
}

export function configurationToSearchParams(
  configuration: Configuration,
  params = new URLSearchParams(),
) {
  params.set("facade", configuration.facade);
  params.set("glazing", configuration.glazing);
  params.set("package", configuration.package);
  return params;
}
