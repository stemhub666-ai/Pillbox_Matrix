import type { EventType, SupplyState, WeightState } from "@/types/mqtt";

type BadgeTone =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "accent";

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
}

const toneMap: Record<BadgeTone, string> = {
  success: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  warning: "bg-amber-50 text-amber-700 ring-amber-200",
  danger: "bg-rose-50 text-rose-700 ring-rose-200",
  info: "bg-sky-50 text-sky-700 ring-sky-200",
  neutral: "bg-slate-100 text-slate-700 ring-slate-200",
  accent: "bg-violet-50 text-violet-700 ring-violet-200"
};

export function getWeightStateTone(weightState?: WeightState): BadgeTone {
  switch (weightState) {
    case "IDLE":
      return "neutral";
    case "TOUCH":
      return "info";
    case "EVENT_DETECTED":
      return "accent";
    case "STABLE_AGAIN":
      return "success";
    default:
      return "neutral";
  }
}

export function getSupplyStateTone(supplyState?: SupplyState): BadgeTone {
  switch (supplyState) {
    case "normal":
      return "success";
    case "low":
      return "warning";
    default:
      return "neutral";
  }
}

export function getEventTone(eventType?: EventType): BadgeTone {
  switch (eventType) {
    case "dose_taken":
      return "success";
    case "low_supply":
      return "warning";
    case "abnormal_change":
      return "accent";
    default:
      return "neutral";
  }
}

export default function StatusBadge({
  label,
  tone = "neutral"
}: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${toneMap[tone]}`}
    >
      {label}
    </span>
  );
}
