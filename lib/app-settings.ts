"use client";

import { DEFAULT_MODULE_IDS, DEFAULT_USER_ID } from "@/lib/config";
import type { AppLanguage, AppSettings, DeviceConfig } from "@/types/app";

const STORAGE_KEY = "pillpilot_app_settings_v1";
const UPDATE_EVENT_NAME = "pillpilot:app-settings-updated";
export const DEFAULT_APP_LANGUAGE: AppLanguage = "zh-CN";

function normalizeLanguage(value: unknown): AppLanguage {
  return value === "en-US" ? "en-US" : "zh-CN";
}

function normalizeDevice(value: unknown, index: number): DeviceConfig | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  const record = value as Record<string, unknown>;
  const moduleId =
    typeof record.moduleId === "string" && record.moduleId.trim()
      ? record.moduleId.trim()
      : "";

  if (!moduleId) {
    return null;
  }

  const displayName =
    typeof record.displayName === "string" && record.displayName.trim()
      ? record.displayName.trim()
      : `Device ${index + 1}`;

  return {
    moduleId,
    displayName
  };
}

function defaultDevices(): DeviceConfig[] {
  return DEFAULT_MODULE_IDS.map((moduleId, index) => ({
    moduleId,
    displayName: `Pillbox ${index + 1}`
  }));
}

export function createDefaultAppSettings(): AppSettings {
  return {
    userId: DEFAULT_USER_ID,
    language: DEFAULT_APP_LANGUAGE,
    devices: defaultDevices()
  };
}

function normalizeSettings(value?: Partial<AppSettings>): AppSettings {
  const hasDeviceList = Array.isArray(value?.devices);
  const devices = hasDeviceList
    ? (value.devices ?? [])
        .map((device, index) => normalizeDevice(device, index))
        .filter((device): device is DeviceConfig => Boolean(device))
    : defaultDevices();

  return {
    userId:
      typeof value?.userId === "string" && value.userId.trim()
        ? value.userId.trim()
        : DEFAULT_USER_ID,
    language: normalizeLanguage(value?.language),
    devices: hasDeviceList ? devices : defaultDevices()
  };
}

export function readAppSettings(): AppSettings {
  if (typeof window === "undefined") {
    return createDefaultAppSettings();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return createDefaultAppSettings();
    }

    return normalizeSettings(JSON.parse(raw) as Partial<AppSettings>);
  } catch {
    return createDefaultAppSettings();
  }
}

export function saveAppSettings(settings: AppSettings): AppSettings {
  const nextSettings = normalizeSettings(settings);

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSettings));
  window.dispatchEvent(new CustomEvent(UPDATE_EVENT_NAME));

  return nextSettings;
}

export function subscribeAppSettingsUpdates(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      callback();
    }
  };

  const handleCustomUpdate = () => {
    callback();
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(UPDATE_EVENT_NAME, handleCustomUpdate);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(UPDATE_EVENT_NAME, handleCustomUpdate);
  };
}

export function getCurrentUserId(): string {
  return readAppSettings().userId;
}

export function getCurrentLanguage(): AppLanguage {
  return readAppSettings().language;
}

export function getDeviceConfig(moduleId: string): DeviceConfig {
  const settings = readAppSettings();

  return (
    settings.devices.find((device) => device.moduleId === moduleId) ?? {
      moduleId,
      displayName: moduleId
    }
  );
}
