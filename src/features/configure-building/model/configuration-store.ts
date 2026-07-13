import { create } from "zustand";

import {
  defaultConfiguration,
  normalizeConfiguration,
  type Configuration,
  type FacadeOption,
  type GlazingOption,
  type PackageOption,
} from "@/entities/configuration";

interface ConfigurationState {
  configuration: Configuration;
  hydrated: boolean;
  hydrate: (configuration: Configuration) => void;
  reset: () => void;
  setFacade: (facade: FacadeOption) => void;
  setGlazing: (glazing: GlazingOption) => void;
  setPackage: (packageOption: PackageOption) => void;
}

export const useConfigurationStore = create<ConfigurationState>((set) => ({
  configuration: defaultConfiguration,
  hydrated: false,
  hydrate: (configuration) =>
    set({ configuration: normalizeConfiguration(configuration), hydrated: true }),
  reset: () => set({ configuration: defaultConfiguration }),
  setFacade: (facade) =>
    set((state) => ({
      configuration: { ...state.configuration, facade },
    })),
  setGlazing: (glazing) =>
    set((state) => ({
      configuration: normalizeConfiguration({
        ...state.configuration,
        glazing,
      }),
    })),
  setPackage: (packageOption) =>
    set((state) => ({
      configuration: normalizeConfiguration({
        ...state.configuration,
        package: packageOption,
      }),
    })),
}));
