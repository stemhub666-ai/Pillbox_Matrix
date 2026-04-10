"use client";

import { useEffect, useState } from "react";
import { DEFAULT_APP_LANGUAGE, getCurrentLanguage } from "@/lib/app-settings";
import { translate } from "@/lib/i18n";
import { usePillboxStore } from "@/lib/store";
import { formatDateTime } from "@/lib/time";

const phaseMap = {
  idle: "尚未连接",
  connecting: "正在连接 MQTT",
  connected: "MQTT 已连接",
  reconnecting: "MQTT 重连中",
  offline: "MQTT 离线",
  error: "MQTT 连接异常"
} as const;

const phaseClassMap = {
  idle: "border-slate-200/80 bg-white/80 text-slate-700",
  connecting: "border-sky-200/80 bg-sky-50/80 text-sky-700",
  connected: "border-emerald-200/80 bg-emerald-50/80 text-emerald-700",
  reconnecting: "border-amber-200/80 bg-amber-50/80 text-amber-700",
  offline: "border-slate-200/80 bg-white/80 text-slate-700",
  error: "border-rose-200/80 bg-rose-50/80 text-rose-700"
} as const;

export default function ConnectionBanner() {
  const connection = usePillboxStore((state) => state.connection);
  const [language, setLanguage] = useState(DEFAULT_APP_LANGUAGE);

  useEffect(() => {
    const refresh = () => {
      setLanguage(getCurrentLanguage());
    };

    refresh();
    window.addEventListener("pillpilot:app-settings-updated", refresh);

    return () => {
      window.removeEventListener("pillpilot:app-settings-updated", refresh);
    };
  }, []);

  return (
    <div
      className={`sticky top-3 z-20 rounded-[28px] border px-4 py-3 shadow-[0_18px_45px_rgba(15,23,42,0.06)] backdrop-blur ${phaseClassMap[connection.phase]}`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold">{phaseMap[connection.phase]}</p>
          <p className="text-xs opacity-80">{connection.brokerUrl}</p>
        </div>

        <div className="text-xs opacity-80">
          <p>clientId: {connection.clientId || "初始化中"}</p>
          <p>
            {translate("connectionStatus", language)}:
            {" "}
            {connection.lastConnectedAt
              ? formatDateTime(connection.lastConnectedAt)
              : "等待连接"}
          </p>
        </div>
      </div>
    </div>
  );
}
