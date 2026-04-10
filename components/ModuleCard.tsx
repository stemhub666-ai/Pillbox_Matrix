"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  createDefaultReminderSchedule,
  formatNextReminderLabel,
  getReminderSchedule,
  subscribeReminderScheduleUpdates
} from "@/lib/reminder-schedule";
import { translate } from "@/lib/i18n";
import { formatNumber, formatRelativeTime, getModulePresence } from "@/lib/time";
import type { AppLanguage } from "@/types/app";
import type { ModuleRuntimeState } from "@/types/mqtt";
import StatusBadge, {
  getEventTone,
  getSupplyStateTone,
  getWeightStateTone
} from "./StatusBadge";

interface ModuleCardProps {
  module: ModuleRuntimeState;
  displayName?: string;
  language?: AppLanguage;
}

export default function ModuleCard({
  module,
  displayName,
  language = "zh-CN"
}: ModuleCardProps) {
  const [now, setNow] = useState(Date.now());
  const [schedule, setSchedule] = useState(() =>
    createDefaultReminderSchedule(module.moduleId)
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 10000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setSchedule(getReminderSchedule(module.moduleId));

    return subscribeReminderScheduleUpdates(() => {
      setSchedule(getReminderSchedule(module.moduleId));
    });
  }, [module.moduleId]);

  const presence = getModulePresence(module, now);
  const weight = module.latestWeight;
  const status = module.latestStatus;
  const lastUpdated = module.lastUpdatedAt
    ? formatRelativeTime(module.lastUpdatedAt, now)
    : "等待数据";

  return (
    <article className="rounded-[30px] border border-white/80 bg-white/90 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-sky-500">
            {translate("module", language)}
          </p>
          <h2 className="mt-2 text-[30px] font-semibold tracking-[-0.03em] text-slate-950">
            {displayName || module.moduleId}
          </h2>
          <p className="mt-1 text-xs text-slate-400">{module.moduleId}</p>
          <p className="mt-1 text-sm text-slate-500">
            {formatNextReminderLabel(schedule, language)}
          </p>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <StatusBadge
            label={presence.label}
            tone={presence.online ? "success" : "neutral"}
          />
          <StatusBadge
            label={
              status?.reminderActive || weight?.reminderActive
                ? translate("running", language)
                : translate("stopped", language)
            }
            tone={status?.reminderActive || weight?.reminderActive ? "danger" : "neutral"}
          />
        </div>
      </div>

      <div className="mt-5 rounded-[28px] bg-[linear-gradient(180deg,#0f172a_0%,#10203c_100%)] p-5 text-white">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-slate-400">净载重</p>
            <p className="mt-2 text-5xl font-semibold tracking-[-0.04em]">
              {formatNumber(weight?.netLoadWeight, 2)}
              <span className="ml-2 text-lg font-medium text-slate-300">g</span>
            </p>
            <p className="mt-2 text-sm text-slate-400">最后更新 {lastUpdated}</p>
          </div>

          <div className="rounded-[22px] bg-white/10 px-4 py-3">
            <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Filtered</p>
            <p className="mt-1 text-2xl font-semibold">
              {formatNumber(weight?.filteredWeight, 2)}
              <span className="ml-1 text-sm font-medium text-slate-300">g</span>
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <StatusBadge
            label={weight?.supplyState ?? "等待 supplyState"}
            tone={getSupplyStateTone(weight?.supplyState)}
          />
          <StatusBadge
            label={weight?.weightState ?? "等待 weightState"}
            tone={getWeightStateTone(weight?.weightState)}
          />
          <StatusBadge
            label={module.lastEventType ?? "暂无事件"}
            tone={getEventTone(module.lastEventType)}
          />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <div className="rounded-[24px] bg-slate-50/90 p-4">
          <p className="text-xs text-slate-400">filteredWeight</p>
          <p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
            {formatNumber(weight?.filteredWeight, 2)} g
          </p>
        </div>

        <div className="rounded-[24px] bg-slate-50/90 p-4">
          <p className="text-xs text-slate-400">deltaWeight</p>
          <p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
            {formatNumber(weight?.deltaWeight, 2)} g
          </p>
        </div>

        <div className="rounded-[24px] bg-slate-50/90 p-4">
          <p className="text-xs text-slate-400">baseline</p>
          <p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
            {formatNumber(weight?.baselineWeight, 2)} g
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-600">
        <div className="rounded-[24px] border border-slate-200/80 bg-white/70 p-4">
          <p className="text-xs text-slate-400">{translate("onlineStatus", language)}</p>
          <p className="mt-1 text-base font-semibold text-slate-950">{presence.label}</p>
          <p className="mt-2 text-xs text-slate-500">
            wifi: {status ? (status.wifiConnected ? "connected" : "offline") : "unknown"}
          </p>
          <p className="text-xs text-slate-500">
            mqtt: {status ? (status.mqttConnected ? "connected" : "offline") : "unknown"}
          </p>
        </div>

        <div className="rounded-[24px] border border-slate-200/80 bg-white/70 p-4">
          <p className="text-xs text-slate-400">{translate("recentEvent", language)}</p>
          <p className="mt-1 text-base font-semibold text-slate-950">
            {module.lastEventType ?? "等待 event"}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            {translate("reminderPlan", language)}:{" "}
            {schedule.enabled ? schedule.time : translate("notEnabled", language)}
          </p>
          <p className="text-xs text-slate-500">
            {translate("activeReminder", language)}:{" "}
            {status?.reminderActive || weight?.reminderActive
              ? translate("running", language)
              : translate("stopped", language)}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-[24px] bg-sky-50/70 px-4 py-4">
        <div>
          <p className="text-sm font-semibold text-slate-950">
            {translate("openModuleDetail", language)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {translate("openModuleDescription", language)}
          </p>
        </div>

        <Link
          href={`/modules/${module.moduleId}`}
          className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white"
        >
          {translate("open", language)}
        </Link>
      </div>
    </article>
  );
}
