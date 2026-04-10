"use client";

import { REMINDER_WINDOWS } from "@/lib/config";
import type { AppLanguage } from "@/types/app";
import type { ReminderSchedule } from "@/types/mqtt";

const STORAGE_KEY = "pillpilot_reminder_schedules_v1";
const UPDATE_EVENT_NAME = "pillpilot:reminder-schedules-updated";
const DEFAULT_TIME = "08:00";

function isValidTime(value: unknown): value is string {
  return typeof value === "string" && /^\d{2}:\d{2}$/.test(value);
}

function isValidWindow(value: unknown): value is number {
  return (
    typeof value === "number" &&
    REMINDER_WINDOWS.some((option) => option.value === value)
  );
}

function normalizeSchedule(
  moduleId: string,
  value?: Partial<ReminderSchedule>
): ReminderSchedule {
  return {
    moduleId,
    enabled: Boolean(value?.enabled),
    time: isValidTime(value?.time) ? value.time : DEFAULT_TIME,
    windowMs: isValidWindow(value?.windowMs)
      ? value.windowMs
      : REMINDER_WINDOWS[0].value,
    lastTriggeredDate:
      typeof value?.lastTriggeredDate === "string"
        ? value.lastTriggeredDate
        : undefined,
    lastAttemptKey:
      typeof value?.lastAttemptKey === "string" ? value.lastAttemptKey : undefined
  };
}

export function createDefaultReminderSchedule(moduleId: string): ReminderSchedule {
  return normalizeSchedule(moduleId);
}

export function readReminderSchedules(): Record<string, ReminderSchedule> {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return {};
    }

    const parsed = JSON.parse(raw) as Record<string, Partial<ReminderSchedule>>;

    return Object.entries(parsed).reduce<Record<string, ReminderSchedule>>(
      (accumulator, [moduleId, schedule]) => {
        accumulator[moduleId] = normalizeSchedule(moduleId, schedule);
        return accumulator;
      },
      {}
    );
  } catch {
    return {};
  }
}

export function getReminderSchedule(moduleId: string): ReminderSchedule {
  const schedules = readReminderSchedules();
  return schedules[moduleId] ?? createDefaultReminderSchedule(moduleId);
}

export function saveReminderSchedule(schedule: ReminderSchedule): ReminderSchedule {
  const schedules = readReminderSchedules();
  const nextSchedule = normalizeSchedule(schedule.moduleId, schedule);

  schedules[schedule.moduleId] = nextSchedule;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(schedules));
  window.dispatchEvent(new CustomEvent(UPDATE_EVENT_NAME));

  return nextSchedule;
}

export function subscribeReminderScheduleUpdates(
  callback: () => void
): () => void {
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

export function getMinuteKey(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  const hours = `${date.getHours()}`.padStart(2, "0");
  const minutes = `${date.getMinutes()}`.padStart(2, "0");

  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

export function getDateKey(date: Date): string {
  return getMinuteKey(date).slice(0, 10);
}

export function formatNextReminderLabel(
  schedule: ReminderSchedule,
  language: AppLanguage = "zh-CN"
): string {
  if (!schedule.enabled) {
    return language === "en-US" ? "Daily reminder disabled" : "未启用每日提醒";
  }

  return language === "en-US"
    ? `Daily ${schedule.time} reminder`
    : `每日 ${schedule.time} 自动提醒`;
}
