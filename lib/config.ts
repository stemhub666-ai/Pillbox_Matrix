export const APP_NAME = "PillPilot Smart Pillbox";
export const APP_SHORT_NAME = "PillPilot";

export const DEFAULT_USER_ID =
  process.env.NEXT_PUBLIC_DEFAULT_USER_ID?.trim() || "user01";

export const DEFAULT_MODULE_IDS = (
  process.env.NEXT_PUBLIC_DEFAULT_MODULE_IDS || "moduleA"
)
  .split(",")
  .map((item) => item.trim())
  .filter(Boolean);

export const MQTT_BROKER_URL =
  process.env.NEXT_PUBLIC_MQTT_BROKER_URL?.trim() ||
  "wss://broker.emqx.io:8084/mqtt";

export const MODULE_OFFLINE_THRESHOLD_MS = 25000;
export const CONNECTION_STALE_THRESHOLD_MS = 15000;
export const MAX_WEIGHT_POINTS = 30;
export const MAX_EVENT_LOGS = 20;
export const DEBUG_MESSAGE_LIMIT = 30;
export const DEBUG_ERROR_LIMIT = 20;

export const REMINDER_WINDOWS = [
  { label: "60 秒", value: 60000 },
  { label: "3 分钟", value: 180000 },
  { label: "5 分钟", value: 300000 }
] as const;
