"use client";

import { useEffect, useState } from "react";
import {
  createDefaultAppSettings,
  DEFAULT_APP_LANGUAGE,
  readAppSettings,
  saveAppSettings
} from "@/lib/app-settings";
import { translate } from "@/lib/i18n";
import type { AppLanguage } from "@/types/app";

export default function SettingsPage() {
  const [settings, setSettings] = useState(createDefaultAppSettings());
  const [language, setLanguage] = useState<AppLanguage>(DEFAULT_APP_LANGUAGE);
  const [newDeviceName, setNewDeviceName] = useState("");
  const [newModuleId, setNewModuleId] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const refresh = () => {
      const nextSettings = readAppSettings();
      setSettings(nextSettings);
      setLanguage(nextSettings.language);
    };

    refresh();
    window.addEventListener("pillpilot:app-settings-updated", refresh);

    return () => {
      window.removeEventListener("pillpilot:app-settings-updated", refresh);
    };
  }, []);

  function persist(nextSettings = settings) {
    const saved = saveAppSettings(nextSettings);
    setSettings(saved);
    setLanguage(saved.language);
    setFeedback(translate("saveSettings", saved.language));
  }

  function addDevice() {
    const moduleId = newModuleId.trim();

    if (!moduleId) {
      return;
    }

    if (settings.devices.some((device) => device.moduleId === moduleId)) {
      setFeedback(`${moduleId} already exists`);
      return;
    }

    const nextSettings = {
      ...settings,
      devices: [
        ...settings.devices,
        {
          moduleId,
          displayName: newDeviceName.trim() || moduleId
        }
      ]
    };

    setNewDeviceName("");
    setNewModuleId("");
    persist(nextSettings);
  }

  function removeDevice(moduleId: string) {
    const nextSettings = {
      ...settings,
      devices: settings.devices.filter((device) => device.moduleId !== moduleId)
    };

    persist(nextSettings);
  }

  return (
    <div className="space-y-5">
      <section className="rounded-[32px] border border-white/80 bg-[linear-gradient(180deg,#f7fbff_0%,#eef7ff_100%)] p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
        <p className="text-[11px] uppercase tracking-[0.22em] text-sky-500">
          {translate("settings", language)}
        </p>
        <h1 className="mt-2 text-[34px] font-semibold tracking-[-0.04em] text-slate-950">
          {translate("settingsTitle", language)}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          {translate("settingsDescription", language)}
        </p>
      </section>

      <section className="rounded-[30px] border border-white/80 bg-white/90 p-5 shadow-[0_18px_45px_rgba(15,23,42,0.06)]">
        <div className="space-y-4">
          <label className="block">
            <p className="text-xs text-slate-400">{translate("userId", language)}</p>
            <input
              className="mt-2 w-full rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none"
              value={settings.userId}
              onChange={(event) =>
                setSettings((current) => ({
                  ...current,
                  userId: event.target.value
                }))
              }
            />
          </label>

          <label className="block">
            <p className="text-xs text-slate-400">{translate("language", language)}</p>
            <select
              className="mt-2 w-full rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none"
              value={settings.language}
              onChange={(event) =>
                setSettings((current) => ({
                  ...current,
                  language: event.target.value as AppLanguage
                }))
              }
            >
              <option value="zh-CN">中文</option>
              <option value="en-US">English</option>
            </select>
          </label>

          <button
            className="w-full rounded-[22px] bg-slate-950 px-4 py-3 text-sm font-semibold text-white"
            onClick={() => persist()}
          >
            {translate("saveSettings", language)}
          </button>
        </div>
      </section>

      <section className="rounded-[30px] border border-white/80 bg-white/90 p-5 shadow-[0_18px_45px_rgba(15,23,42,0.06)]">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-950">
            {translate("addDevice", language)}
          </p>
          <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 ring-1 ring-sky-200">
            {settings.devices.length}
          </span>
        </div>
        <div className="mt-4 space-y-3">
          <input
            className="w-full rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none"
            placeholder={translate("displayName", language)}
            value={newDeviceName}
            onChange={(event) => setNewDeviceName(event.target.value)}
          />
          <input
            className="w-full rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none"
            placeholder={translate("moduleId", language)}
            value={newModuleId}
            onChange={(event) => setNewModuleId(event.target.value)}
          />
          <button
            className="w-full rounded-[22px] bg-sky-500 px-4 py-3 text-sm font-semibold text-white"
            onClick={addDevice}
          >
            {translate("addDevice", language)}
          </button>
        </div>
      </section>

      <section className="rounded-[30px] border border-white/80 bg-white/90 p-5 shadow-[0_18px_45px_rgba(15,23,42,0.06)]">
        <p className="text-sm font-semibold text-slate-950">
          {translate("currentDevices", language)}
        </p>
        <div className="mt-4 space-y-3">
          {settings.devices.length === 0 ? (
            <p className="text-sm text-slate-500">{translate("noDevices", language)}</p>
          ) : (
            settings.devices.map((device) => (
              <div
                key={device.moduleId}
                className="flex items-center justify-between rounded-[22px] border border-slate-100 bg-[linear-gradient(180deg,#fbfdff_0%,#f8fafc_100%)] px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-950">{device.displayName}</p>
                  <p className="text-xs text-slate-500">{device.moduleId}</p>
                </div>

                <button
                  className="rounded-full bg-white px-3 py-2 text-xs font-semibold text-rose-600 ring-1 ring-rose-200"
                  onClick={() => removeDevice(device.moduleId)}
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      <p className="px-2 text-xs text-slate-500">{feedback}</p>
    </div>
  );
}
