"use client";

import { useEffect } from "react";

import {
  configurationFromSearchParams,
  configurationToSearchParams,
} from "@/entities/configuration";

import { useConfigurationStore } from "../model/configuration-store";

export function ConfigurationRuntime() {
  useEffect(() => {
    const writeUrl = (
      configuration: ReturnType<typeof configurationFromSearchParams>,
    ) => {
      const params = configurationToSearchParams(
        configuration,
        new URLSearchParams(window.location.search),
      );
      const query = params.toString();
      const nextUrl = `${window.location.pathname}${
        query ? `?${query}` : ""
      }${window.location.hash}`;

      window.history.replaceState(null, "", nextUrl);
    };

    const hydrateFromUrl = () => {
      const configuration = configurationFromSearchParams(
        new URLSearchParams(window.location.search),
      );

      useConfigurationStore.getState().hydrate(configuration);
      writeUrl(configuration);
    };

    const unsubscribe = useConfigurationStore.subscribe(
      (state, previousState) => {
        if (
          !state.hydrated ||
          state.configuration === previousState.configuration
        ) {
          return;
        }

        writeUrl(state.configuration);
      },
    );

    hydrateFromUrl();
    window.addEventListener("popstate", hydrateFromUrl);

    return () => {
      unsubscribe();
      window.removeEventListener("popstate", hydrateFromUrl);
    };
  }, []);

  return null;
}
