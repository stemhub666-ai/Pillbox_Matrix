"use client";

import { useEffect } from "react";
import { mqttClient } from "@/lib/mqtt-client";
import {
  getDateKey,
  getMinuteKey,
  readReminderSchedules,
  saveReminderSchedule
} from "@/lib/reminder-schedule";

export default function ReminderSchedulerBootstrap() {
  useEffect(() => {
    const runScheduler = async () => {
      const schedules = readReminderSchedules();
      const now = new Date();
      const minuteKey = getMinuteKey(now);
      const currentTime = minuteKey.slice(-5);
      const dateKey = getDateKey(now);

      for (const schedule of Object.values(schedules)) {
        if (!schedule.enabled || schedule.time !== currentTime) {
          continue;
        }

        if (schedule.lastAttemptKey === minuteKey) {
          continue;
        }

        const attemptedSchedule = saveReminderSchedule({
          ...schedule,
          lastAttemptKey: minuteKey
        });

        try {
          await mqttClient.publishControl(attemptedSchedule.moduleId, {
            reminderActive: true,
            windowMs: attemptedSchedule.windowMs
          });

          saveReminderSchedule({
            ...attemptedSchedule,
            lastTriggeredDate: dateKey
          });
        } catch {
          continue;
        }
      }
    };

    void runScheduler();
    const timer = window.setInterval(() => {
      void runScheduler();
    }, 15000);

    return () => window.clearInterval(timer);
  }, []);

  return null;
}
