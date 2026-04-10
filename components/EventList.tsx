import { formatNumber } from "@/lib/time";
import type { EventMessage } from "@/types/mqtt";
import StatusBadge, { getEventTone, getWeightStateTone } from "./StatusBadge";

interface EventListProps {
  events: EventMessage[];
}

export default function EventList({ events }: EventListProps) {
  if (events.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white/60 p-5 text-sm text-slate-500">
        暂无事件日志，等待设备推送 event 消息。
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {events.map((event, index) => (
        <article
          key={`${event.timestamp}-${index}`}
          className="rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm"
        >
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge label={event.eventType} tone={getEventTone(event.eventType)} />
            <StatusBadge
              label={event.weightState}
              tone={getWeightStateTone(event.weightState)}
            />
            <span className="text-xs text-slate-500">设备时间戳 {event.timestamp}</span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 text-sm text-slate-600">
            <div>
              <p className="text-xs text-slate-400">timestamp</p>
              <p className="font-medium text-slate-900">{event.timestamp}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">deltaWeight</p>
              <p className="font-medium text-slate-900">
                {formatNumber(event.deltaWeight, 2)} g
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">filteredWeight</p>
              <p className="font-medium text-slate-900">
                {formatNumber(event.filteredWeight, 2)} g
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">baselineWeight</p>
              <p className="font-medium text-slate-900">
                {formatNumber(event.baselineWeight, 2)} g
              </p>
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-500">
            systemState: <span className="font-medium text-slate-700">{event.systemState}</span>
          </p>
        </article>
      ))}
    </div>
  );
}
