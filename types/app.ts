export type AppLanguage = "zh-CN" | "en-US";

export interface DeviceConfig {
  moduleId: string;
  displayName: string;
}

export interface AppSettings {
  userId: string;
  language: AppLanguage;
  devices: DeviceConfig[];
}
