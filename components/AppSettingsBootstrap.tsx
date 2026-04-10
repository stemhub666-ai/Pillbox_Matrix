"use client";

import { useEffect } from "react";
import { readAppSettings, subscribeAppSettingsUpdates } from "@/lib/app-settings";
import { mqttClient } from "@/lib/mqtt-client";
import { usePillboxStore } from "@/lib/store";

export default function AppSettingsBootstrap() {
  useEffect(() => {
    const sync = () => {
      const settings = readAppSettings();

      settings.devices.forEach((device) => {
        usePillboxStore.getState().ensureModule(device.moduleId, settings.userId);
      });

      void mqttClient.connect(settings.userId);
    };

    sync();
    return subscribeAppSettingsUpdates(sync);
  }, []);

  return null;
}
