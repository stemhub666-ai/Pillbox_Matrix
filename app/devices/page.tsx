"use client";

import { useEffect, useMemo, useState } from "react";
import ModuleCard from "@/components/ModuleCard";
import {
  createDefaultAppSettings,
  DEFAULT_APP_LANGUAGE,
  getCurrentLanguage,
  readAppSettings
} from "@/lib/app-settings";
import { translate } from "@/lib/i18n";
import { getModuleStateSnapshot, usePillboxStore } from "@/lib/store";

export default function DevicesPage() {
  const modulesMap = usePillboxStore((state) => state.modules);
  const [language, setLanguage] = useState(DEFAULT_APP_LANGUAGE);
  const [settings, setSettings] = useState(createDefaultAppSettings());

  useEffect(() => {
    const refresh = () => {
      setLanguage(getCurrentLanguage());
      setSettings(readAppSettings());
    };

    refresh();
    window.addEventListener("pillpilot:app-settings-updated", refresh);

    return () => {
      window.removeEventListener("pillpilot:app-settings-updated", refresh);
    };
  }, []);

  const deviceStates = useMemo(
    () =>
      settings.devices.map((device) => ({
        config: device,
        module: modulesMap[device.moduleId] ?? getModuleStateSnapshot(device.moduleId)
      })),
    [modulesMap, settings.devices]
  );

  return (
    <div className="space-y-5">
      <section className="rounded-[32px] border border-white/80 bg-[linear-gradient(180deg,#f7fbff_0%,#eef7ff_100%)] p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
        <p className="text-[11px] uppercase tracking-[0.22em] text-sky-500">
          {translate("devices", language)}
        </p>
        <h1 className="mt-2 text-[34px] font-semibold tracking-[-0.04em] text-slate-950">
          {translate("devicesTitle", language)}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          {translate("devicesDescription", language)}
        </p>
      </section>

      <section className="space-y-4">
        {deviceStates.map(({ config, module }) => (
          <ModuleCard
            key={config.moduleId}
            module={module}
            displayName={config.displayName}
            language={language}
          />
        ))}
      </section>
    </div>
  );
}
