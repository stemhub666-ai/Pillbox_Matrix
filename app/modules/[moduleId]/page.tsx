"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import ControlPanel from "@/components/ControlPanel";
import EventList from "@/components/EventList";
import StatusBadge, {
  getEventTone,
  getSupplyStateTone,
  getWeightStateTone
} from "@/components/StatusBadge";
import {
  DEFAULT_APP_LANGUAGE,
  getCurrentLanguage,
  getCurrentUserId,
  getDeviceConfig
} from "@/lib/app-settings";
import { translate } from "@/lib/i18n";
import WeightChart from "@/components/WeightChart";
import { getModuleStateSnapshot, usePillboxStore } from "@/lib/store";
import { formatNumber, formatRelativeTime, formatUptime, getModulePresence } from "@/lib/time";
import { buildTopic } from "@/lib/topic-utils";

function MetricCard({
  label,
  value
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-2 text-lg font-semibold text-slate-950">{value}</p>
    </div>
  );
}

export default function ModuleDetailPage() {
  const [now, setNow] = useState(Date.now());
  const [language, setLanguage] = useState(DEFAULT_APP_LANGUAGE);
  const params = useParams<{ moduleId: string }>();
  const moduleId = params.moduleId;
  const [deviceName, setDeviceName] = useState(moduleId);
  const moduleState =
    usePillboxStore((state) => state.modules[moduleId]) ??
    getModuleStateSnapshot(moduleId);
  const connection = usePillboxStore((state) => state.connection);
  const presence = getModulePresence(moduleState, now);
  const weight = moduleState.latestWeight;
  const status = moduleState.latestStatus;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 10000);

    const refreshLanguage = () => {
      setLanguage(getCurrentLanguage());
      setDeviceName(getDeviceConfig(moduleId).displayName);
    };

    refreshLanguage();
    window.addEventListener("pillpilot:app-settings-updated", refreshLanguage);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("pillpilot:app-settings-updated", refreshLanguage);
    };
  }, [moduleId]);

  return (
    <div className="space-y-5">
      <section className="rounded-[32px] border border-white/80 bg-[linear-gradient(180deg,#f7fbff_0%,#eef7ff_100%)] p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
        <Link href="/" className="text-sm font-medium text-sky-600">
          ← {translate("home", language)}
        </Link>

        <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-sky-500">Module Detail</p>
            <h1 className="mt-2 text-[34px] font-semibold tracking-[-0.04em] text-slate-950">
              {deviceName}
            </h1>
            <p className="mt-1 text-xs text-slate-400">{moduleId}</p>
            <p className="mt-2 text-sm text-slate-500">
              最后更新 {formatRelativeTime(moduleState.lastUpdatedAt, now)}
            </p>
            <p className="mt-1 text-xs leading-6 text-slate-500">
              {translate("moduleDetailDescription", language)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <StatusBadge
              label={presence.label}
              tone={presence.online ? "success" : "neutral"}
            />
            <StatusBadge
              label={moduleState.lastEventType ?? "暂无事件"}
              tone={getEventTone(moduleState.lastEventType)}
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 text-slate-950">
          <div className="rounded-[28px] bg-white p-4 shadow-sm ring-1 ring-slate-100">
            <p className="text-xs text-slate-400">净载重</p>
            <p className="mt-2 text-4xl font-semibold tracking-[-0.04em]">
              {formatNumber(weight?.netLoadWeight, 2)}
              <span className="ml-2 text-sm font-medium text-slate-500">g</span>
            </p>
          </div>
          <div className="rounded-[28px] bg-white p-4 shadow-sm ring-1 ring-slate-100">
            <p className="text-xs text-slate-400">滤波重量</p>
            <p className="mt-2 text-4xl font-semibold tracking-[-0.04em]">
              {formatNumber(weight?.filteredWeight, 2)}
              <span className="ml-2 text-sm font-medium text-slate-500">g</span>
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-950">实时重量信息</h2>
          <div className="flex gap-2">
            <StatusBadge
              label={weight?.supplyState ?? "等待 supplyState"}
              tone={getSupplyStateTone(weight?.supplyState)}
            />
            <StatusBadge
              label={weight?.weightState ?? "等待 weightState"}
              tone={getWeightStateTone(weight?.weightState)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <MetricCard label="rawWeight" value={`${formatNumber(weight?.rawWeight, 2)} g`} />
          <MetricCard
            label="batchMeanWeight"
            value={`${formatNumber(weight?.batchMeanWeight, 2)} g`}
          />
          <MetricCard label="medianWeight" value={`${formatNumber(weight?.medianWeight, 2)} g`} />
          <MetricCard
            label="filteredWeight"
            value={`${formatNumber(weight?.filteredWeight, 2)} g`}
          />
          <MetricCard
            label="baselineWeight"
            value={`${formatNumber(weight?.baselineWeight, 2)} g`}
          />
          <MetricCard label="deltaWeight" value={`${formatNumber(weight?.deltaWeight, 2)} g`} />
          <MetricCard
            label="netLoadWeight"
            value={`${formatNumber(weight?.netLoadWeight, 2)} g`}
          />
          <MetricCard
            label="reminderActive"
            value={weight ? (weight.reminderActive ? "true" : "false") : "--"}
          />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-950">设备状态信息</h2>
        <div className="grid grid-cols-2 gap-3">
          <MetricCard
            label="wifiConnected"
            value={status ? (status.wifiConnected ? "true" : "false") : "--"}
          />
          <MetricCard
            label="mqttConnected"
            value={status ? (status.mqttConnected ? "true" : "false") : "--"}
          />
          <MetricCard label="ip" value={status?.ip ?? "等待 status"} />
          <MetricCard label="rssi" value={status ? `${status.rssi} dBm` : "--"} />
          <MetricCard label="uptime" value={formatUptime(status?.uptime)} />
          <MetricCard label="freeHeap" value={status ? `${status.freeHeap} bytes` : "--"} />
          <MetricCard
            label="controlTopic"
            value={status?.controlTopic ?? buildTopic(getCurrentUserId(), moduleId, "control")}
          />
          <MetricCard
            label="MQTT Session"
            value={connection.connected ? "Connected" : connection.phase}
          />
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-950">重量曲线</h2>
          <p className="text-xs text-slate-500">最近 30 条 filteredWeight / baselineWeight</p>
        </div>
        <WeightChart points={moduleState.recentWeights} />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-950">控制面板</h2>
        <ControlPanel moduleId={moduleId} />
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-950">事件日志</h2>
          <p className="text-xs text-slate-500">最近 20 条 event</p>
        </div>
        <EventList events={moduleState.recentEvents} />
      </section>
    </div>
  );
}
