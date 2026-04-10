"use client";

import Link from "next/link";
import { usePillboxStore } from "@/lib/store";
import { formatDateTime } from "@/lib/time";

function JsonBlock({ value }: { value: string }) {
  return (
    <pre className="overflow-x-auto rounded-2xl bg-slate-950 p-4 text-xs leading-6 text-slate-100">
      {value}
    </pre>
  );
}

export default function DebugPage() {
  const connection = usePillboxStore((state) => state.connection);
  const inboundMessages = usePillboxStore((state) => state.inboundMessages);
  const outboundMessages = usePillboxStore((state) => state.outboundMessages);
  const errors = usePillboxStore((state) => state.errors);

  return (
    <div className="space-y-4">
      <section className="rounded-[30px] bg-slate-950 p-5 text-white shadow-panel">
        <Link href="/" className="text-sm font-medium text-sky-300">
          ← 返回 Dashboard
        </Link>

        <div className="mt-4">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Developer Tools</p>
          <h1 className="mt-2 text-3xl font-bold">MQTT Debug Console</h1>
          <p className="mt-2 text-sm text-slate-300">
            面向联调阶段的连接状态、topic 订阅、原始报文与错误追踪页面
          </p>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-950">连接状态</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs text-slate-400">phase</p>
            <p className="mt-2 font-semibold text-slate-950">{connection.phase}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs text-slate-400">connected</p>
            <p className="mt-2 font-semibold text-slate-950">
              {connection.connected ? "true" : "false"}
            </p>
          </div>
          <div className="col-span-2 rounded-2xl bg-slate-50 p-4">
            <p className="text-xs text-slate-400">clientId</p>
            <p className="mt-2 break-all font-semibold text-slate-950">
              {connection.clientId || "初始化中"}
            </p>
          </div>
          <div className="col-span-2 rounded-2xl bg-slate-50 p-4">
            <p className="text-xs text-slate-400">brokerUrl</p>
            <p className="mt-2 break-all font-semibold text-slate-950">
              {connection.brokerUrl}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs text-slate-400">reconnectAttempts</p>
            <p className="mt-2 font-semibold text-slate-950">{connection.reconnectAttempts}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs text-slate-400">lastConnectedAt</p>
            <p className="mt-2 font-semibold text-slate-950">
              {connection.lastConnectedAt
                ? formatDateTime(connection.lastConnectedAt)
                : "等待连接"}
            </p>
          </div>
          <div className="col-span-2 rounded-2xl bg-slate-50 p-4">
            <p className="text-xs text-slate-400">lastError</p>
            <p className="mt-2 break-all font-semibold text-slate-950">
              {connection.lastError ?? "无"}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-950">订阅 topics</h2>
        <div className="mt-4 space-y-2">
          {connection.subscriptions.length === 0 ? (
            <p className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-500">
              连接建立后将显示订阅列表。
            </p>
          ) : (
            connection.subscriptions.map((topic) => (
              <div
                key={topic}
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800"
              >
                {topic}
              </div>
            ))
          )}
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-950">最近收到的原始消息</h2>
          <span className="text-xs text-slate-500">{inboundMessages.length} 条</span>
        </div>
        <div className="mt-4 space-y-3">
          {inboundMessages.length === 0 ? (
            <p className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-500">
              等待设备上报消息。
            </p>
          ) : (
            inboundMessages.map((message) => (
              <div key={message.id} className="rounded-2xl border border-slate-200 p-4">
                <p className="text-xs text-slate-400">{formatDateTime(message.recordedAt)}</p>
                <p className="mt-1 break-all text-sm font-semibold text-slate-950">
                  {message.topic}
                </p>
                <JsonBlock value={message.payload} />
              </div>
            ))
          )}
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-950">最近发送的 control</h2>
          <span className="text-xs text-slate-500">{outboundMessages.length} 条</span>
        </div>
        <div className="mt-4 space-y-3">
          {outboundMessages.length === 0 ? (
            <p className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-500">
              尚未下发 control 指令。
            </p>
          ) : (
            outboundMessages.map((message) => (
              <div key={message.id} className="rounded-2xl border border-slate-200 p-4">
                <p className="text-xs text-slate-400">{formatDateTime(message.recordedAt)}</p>
                <p className="mt-1 break-all text-sm font-semibold text-slate-950">
                  {message.topic}
                </p>
                <JsonBlock value={message.payload} />
              </div>
            ))
          )}
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-950">错误信息</h2>
          <span className="text-xs text-slate-500">{errors.length} 条</span>
        </div>
        <div className="mt-4 space-y-3">
          {errors.length === 0 ? (
            <p className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-500">暂无错误</p>
          ) : (
            errors.map((error) => (
              <div key={error.id} className="rounded-2xl border border-rose-200 bg-rose-50 p-4">
                <p className="text-xs text-rose-500">{formatDateTime(error.recordedAt)}</p>
                <p className="mt-1 text-sm font-semibold text-rose-900">{error.message}</p>
                {error.topic ? (
                  <p className="mt-2 break-all text-xs text-rose-700">topic: {error.topic}</p>
                ) : null}
                {error.payload ? <JsonBlock value={error.payload} /> : null}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
