import { MODULE_OFFLINE_THRESHOLD_MS } from "@/lib/config";
import type { ModuleRuntimeState } from "@/types/mqtt";

export function formatNumber(value?: number, digits = 2): string {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "--";
  }

  return value.toFixed(digits);
}

export function formatDateTime(timestamp?: number): string {
  if (!timestamp) {
    return "等待数据";
  }

  return new Intl.DateTimeFormat("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    month: "2-digit",
    day: "2-digit"
  }).format(timestamp);
}

export function formatRelativeTime(
  timestamp?: number,
  currentTime = Date.now()
): string {
  if (!timestamp) {
    return "等待数据";
  }

  const diff = currentTime - timestamp;

  if (diff < 1000) {
    return "刚刚";
  }

  if (diff < 60000) {
    return `${Math.floor(diff / 1000)} 秒前`;
  }

  if (diff < 3600000) {
    return `${Math.floor(diff / 60000)} 分钟前`;
  }

  return `${Math.floor(diff / 3600000)} 小时前`;
}

export function formatUptime(ms?: number): string {
  if (typeof ms !== "number") {
    return "--";
  }

  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `${hours}h ${minutes}m ${seconds}s`;
}

export function getModulePresence(
  module: ModuleRuntimeState,
  currentTime = Date.now()
): {
  online: boolean;
  label: string;
} {
  if (!module.lastUpdatedAt) {
    return {
      online: false,
      label: "等待数据"
    };
  }

  const isFresh =
    currentTime - module.lastUpdatedAt <= MODULE_OFFLINE_THRESHOLD_MS;

  if (!isFresh) {
    return {
      online: false,
      label: "可能离线"
    };
  }

  return {
    online: true,
    label: "在线"
  };
}
