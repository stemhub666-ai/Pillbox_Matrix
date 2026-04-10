"use client";

import { useEffect, useMemo, useState } from "react";
import { REMINDER_WINDOWS } from "@/lib/config";
import { mqttClient } from "@/lib/mqtt-client";
import {
  createDefaultReminderSchedule,
  formatNextReminderLabel,
  getReminderSchedule,
  saveReminderSchedule,
  subscribeReminderScheduleUpdates
} from "@/lib/reminder-schedule";
import type { ReminderSchedule } from "@/types/mqtt";

interface ControlPanelProps {
  moduleId: string;
  compact?: boolean;
}

export default function ControlPanel({
  moduleId,
  compact = false
}: ControlPanelProps) {
  const [schedule, setSchedule] = useState<ReminderSchedule>(() =>
    createDefaultReminderSchedule(moduleId)
  );
  const [submittingAction, setSubmittingAction] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string>("");

  const buttonClassName = useMemo(
    () =>
      compact
        ? "rounded-2xl px-3 py-2 text-sm font-semibold"
        : "rounded-2xl px-4 py-3 text-sm font-semibold",
    [compact]
  );

  useEffect(() => {
    setSchedule(getReminderSchedule(moduleId));

    return subscribeReminderScheduleUpdates(() => {
      setSchedule(getReminderSchedule(moduleId));
    });
  }, [moduleId]);

  async function runAction(action: string, payload: object) {
    setSubmittingAction(action);
    setFeedback("");

    try {
      await mqttClient.publishControl(moduleId, payload);
      setFeedback("指令已发送");
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "指令发送失败");
    } finally {
      setSubmittingAction(null);
    }
  }

  function updateSchedule(patch: Partial<ReminderSchedule>) {
    setSchedule((current) => ({
      ...current,
      ...patch
    }));
  }

  function saveSchedule(enabled: boolean) {
    const nextSchedule = saveReminderSchedule({
      ...schedule,
      moduleId,
      enabled
    });

    setSchedule(nextSchedule);
    setFeedback(
      enabled
        ? `${formatNextReminderLabel(nextSchedule)}，到点后会自动下发提醒`
        : "已关闭每日提醒"
    );
  }

  return (
    <div className="rounded-[28px] border border-white/80 bg-white/90 p-5 shadow-[0_18px_45px_rgba(15,23,42,0.06)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-rose-500">
            Reminder
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900">控制面板</p>
          <p className="text-xs text-slate-500">module: {moduleId}</p>
          <p className="mt-1 text-xs text-slate-500">
            {formatNextReminderLabel(schedule)}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            schedule.enabled
              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
              : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"
          }`}
        >
          {schedule.enabled ? "已启用闹钟" : "未启用"}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-[1fr_auto] gap-3">
        <label className="rounded-[22px] border border-slate-200 bg-slate-50 px-3 py-3">
          <p className="text-xs text-slate-400">提醒时间</p>
          <input
            type="time"
            className="mt-1 w-full bg-transparent text-base font-semibold text-slate-900 outline-none"
            value={schedule.time}
            onChange={(event) => updateSchedule({ time: event.target.value })}
          />
        </label>

        <label className="rounded-[22px] border border-slate-200 bg-slate-50 px-3 py-3">
          <p className="text-xs text-slate-400">提醒时长</p>
          <select
            className="mt-1 bg-transparent text-base font-semibold text-slate-900 outline-none"
            value={schedule.windowMs}
            onChange={(event) =>
              updateSchedule({ windowMs: Number(event.target.value) })
            }
          >
            {REMINDER_WINDOWS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3">
        <button
          className={`${buttonClassName} bg-rose-500 text-white`}
          disabled={submittingAction !== null}
          onClick={() => saveSchedule(true)}
        >
          保存每日提醒
        </button>

        <button
          className={`${buttonClassName} bg-slate-900 text-white`}
          disabled={submittingAction !== null}
          onClick={() => saveSchedule(false)}
        >
          关闭每日提醒
        </button>

        <button
          className={`${buttonClassName} bg-brand-600 text-white disabled:cursor-not-allowed disabled:bg-brand-100 disabled:text-brand-700`}
          disabled={submittingAction !== null}
          onClick={() =>
            runAction("test", {
              reminderActive: true,
              windowMs: schedule.windowMs
            })
          }
        >
          {submittingAction === "test" ? "发送中..." : "立即测试提醒"}
        </button>

        <button
          className={`${buttonClassName} bg-slate-800 text-white disabled:cursor-not-allowed disabled:bg-slate-400`}
          disabled={submittingAction !== null}
          onClick={() =>
            runAction("stop", {
              reminderActive: false
            })
          }
        >
          {submittingAction === "stop" ? "发送中..." : "停止当前提醒"}
        </button>

        <button
          className={`${buttonClassName} bg-amber-400 text-slate-950 disabled:cursor-not-allowed disabled:bg-amber-200`}
          disabled={submittingAction !== null}
          onClick={() =>
            runAction("clear", {
              clearLowSupply: true
            })
          }
        >
          {submittingAction === "clear" ? "发送中..." : "清除低库存"}
        </button>
      </div>

      <p className="mt-3 min-h-5 text-xs text-slate-500">{feedback}</p>
    </div>
  );
}
