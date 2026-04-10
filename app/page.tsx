"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import ConnectionBanner from "@/components/ConnectionBanner";
import {
  createDefaultAppSettings,
  DEFAULT_APP_LANGUAGE,
  getCurrentLanguage,
  readAppSettings
} from "@/lib/app-settings";
import { translate } from "@/lib/i18n";
import { usePillboxStore } from "@/lib/store";

export default function DashboardPage() {
  const modulesMap = usePillboxStore((state) => state.modules);
  const connection = usePillboxStore((state) => state.connection);
  const [language, setLanguage] = useState(DEFAULT_APP_LANGUAGE);
  const [settings, setSettings] = useState(createDefaultAppSettings());
  const modules = useMemo(
    () =>
      Object.values(modulesMap).sort((left, right) =>
        left.moduleId.localeCompare(right.moduleId)
      ),
    [modulesMap]
  );
  const onlineModules = modules.filter((module) => module.online).length;
  const latestModule =
    settings.devices
      .map((device) => modulesMap[device.moduleId])
      .find((module) => Boolean(module)) ?? modules[0];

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

  return (
    <div className="space-y-5">
      <ConnectionBanner />

      <section className="rounded-[32px] border border-white/80 bg-[linear-gradient(180deg,#f7fbff_0%,#eef7ff_100%)] p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-sky-500">PillPilot</p>
            <h1 className="mt-2 text-[34px] font-semibold tracking-[-0.04em] text-slate-950">
              {translate("dashboardTitle", language)}
            </h1>
            <p className="mt-2 max-w-[18rem] text-sm leading-6 text-slate-500">
              {translate("userId", language)} {settings.userId} · {translate("dashboardDescription", language)}
            </p>
          </div>

          <Link
            href="/debug"
            className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200"
          >
            Debug
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3">
          <div className="rounded-[26px] bg-white p-4 shadow-sm ring-1 ring-slate-100">
            <p className="text-xs text-slate-400">{translate("moduleTotal", language)}</p>
            <p className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-slate-950">
              {settings.devices.length}
            </p>
          </div>
          <div className="rounded-[26px] bg-white p-4 shadow-sm ring-1 ring-slate-100">
            <p className="text-xs text-slate-400">{translate("onlineModules", language)}</p>
            <p className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-slate-950">
              {onlineModules}
            </p>
          </div>
          <div className="rounded-[26px] bg-white p-4 shadow-sm ring-1 ring-slate-100">
            <p className="text-xs text-slate-400">{translate("mqttStatus", language)}</p>
            <p className="mt-2 text-xl font-semibold tracking-[-0.03em] text-slate-950">
              {connection.connected
                ? translate("connected", language)
                : translate("offline", language)}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-[26px] bg-white/80 p-4 ring-1 ring-slate-100">
          <p className="text-sm font-semibold text-slate-950">PWA App</p>
          <p className="mt-1 text-xs leading-6 text-slate-500">
            {translate("productStructure", language)}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4">
        <Link
          href="/devices"
          className="rounded-[28px] bg-white p-5 shadow-[0_18px_45px_rgba(15,23,42,0.06)] ring-1 ring-slate-100"
        >
          <p className="text-xs uppercase tracking-[0.18em] text-sky-500">
            {translate("devices", language)}
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
            {settings.devices.length}
          </p>
          <p className="mt-2 text-xs leading-6 text-slate-500">
            {translate("devicesDescription", language)}
          </p>
        </Link>

        <Link
          href="/settings"
          className="rounded-[28px] bg-white p-5 shadow-[0_18px_45px_rgba(15,23,42,0.06)] ring-1 ring-slate-100"
        >
          <p className="text-xs uppercase tracking-[0.18em] text-emerald-500">
            {translate("settings", language)}
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
            {language === "zh-CN" ? "中文" : "English"}
          </p>
          <p className="mt-2 text-xs leading-6 text-slate-500">
            {translate("settingsDescription", language)}
          </p>
        </Link>
      </section>

      <section className="rounded-[30px] border border-white/80 bg-white/90 p-5 shadow-[0_18px_45px_rgba(15,23,42,0.06)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-sky-500">
              {translate("weightOverview", language)}
            </p>
            <p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
              {latestModule?.moduleId ?? "--"}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              {latestModule?.latestWeight
                ? `netLoadWeight ${latestModule.latestWeight.netLoadWeight.toFixed(2)} g`
                : "等待最新重量消息"}
            </p>
          </div>

          <Link
            href={latestModule ? `/modules/${latestModule.moduleId}` : "/devices"}
            className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white"
          >
            {translate("open", language)}
          </Link>
        </div>
      </section>
    </div>
  );
}
