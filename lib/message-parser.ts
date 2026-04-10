import type {
  EventMessage,
  EventType,
  MessageType,
  StatusMessage,
  SupplyState,
  WeightMessage,
  WeightState
} from "@/types/mqtt";

type ParseResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === "boolean";
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function toNumber(value: unknown): number | null {
  if (isNumber(value)) {
    return value;
  }

  if (isString(value)) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

function toBoolean(value: unknown): boolean | null {
  if (isBoolean(value)) {
    return value;
  }

  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  return null;
}

function toWeightState(value: unknown): WeightState | undefined {
  if (
    value === "IDLE" ||
    value === "TOUCH" ||
    value === "EVENT_DETECTED" ||
    value === "STABLE_AGAIN"
  ) {
    return value;
  }

  return undefined;
}

function toSupplyState(value: unknown): SupplyState | undefined {
  if (value === "normal" || value === "low") {
    return value;
  }

  return undefined;
}

function toEventType(value: unknown): EventType | undefined {
  if (
    value === "dose_taken" ||
    value === "low_supply" ||
    value === "abnormal_change"
  ) {
    return value;
  }

  return undefined;
}

function parseJson(payload: string): ParseResult<Record<string, unknown>> {
  try {
    const parsed = JSON.parse(payload);

    if (!isObject(parsed)) {
      return {
        ok: false,
        error: "Payload 不是 JSON 对象"
      };
    }

    return {
      ok: true,
      data: parsed
    };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "未知 JSON 解析错误"
    };
  }
}

function normalizeWeightMessage(value: unknown): WeightMessage | null {
  if (!isObject(value)) {
    return null;
  }

  const filteredWeight = toNumber(value.filteredWeight);
  const baselineWeight = toNumber(value.baselineWeight);
  const rawWeight = toNumber(value.rawWeight) ?? filteredWeight;
  const batchMeanWeight = toNumber(value.batchMeanWeight) ?? filteredWeight;
  const medianWeight = toNumber(value.medianWeight) ?? filteredWeight;
  const resolvedBaselineWeight = baselineWeight ?? filteredWeight;
  const deltaWeight =
    toNumber(value.deltaWeight) ??
    (filteredWeight !== null && resolvedBaselineWeight !== null
      ? filteredWeight - resolvedBaselineWeight
      : null);
  const netLoadWeight = toNumber(value.netLoadWeight) ?? deltaWeight;

  if (
    filteredWeight === null ||
    rawWeight === null ||
    batchMeanWeight === null ||
    medianWeight === null ||
    resolvedBaselineWeight === null ||
    deltaWeight === null ||
    netLoadWeight === null
  ) {
    return null;
  }

  return {
    timestamp: toNumber(value.timestamp) ?? Date.now(),
    rawWeight,
    batchMeanWeight,
    medianWeight,
    filteredWeight,
    baselineWeight: resolvedBaselineWeight,
    deltaWeight,
    netLoadWeight,
    supplyState: toSupplyState(value.supplyState) ?? "normal",
    weightState: toWeightState(value.weightState) ?? "IDLE",
    reminderActive: toBoolean(value.reminderActive) ?? false
  };
}

function normalizeStatusMessage(value: unknown): StatusMessage | null {
  if (!isObject(value)) {
    return null;
  }

  const ip = isString(value.ip) ? value.ip : "";
  const rssi = toNumber(value.rssi);
  const uptime = toNumber(value.uptime);
  const freeHeap = toNumber(value.freeHeap);

  if (rssi === null || uptime === null || freeHeap === null) {
    return null;
  }

  return {
    wifiConnected: toBoolean(value.wifiConnected) ?? false,
    mqttConnected: toBoolean(value.mqttConnected) ?? false,
    ip,
    rssi,
    uptime,
    freeHeap,
    reminderActive: toBoolean(value.reminderActive) ?? false,
    controlTopic: isString(value.controlTopic) ? value.controlTopic : ""
  };
}

function normalizeEventMessage(value: unknown): EventMessage | null {
  if (!isObject(value)) {
    return null;
  }

  const eventType = toEventType(value.eventType);
  const filteredWeight = toNumber(value.filteredWeight);
  const baselineWeight = toNumber(value.baselineWeight);
  const deltaWeight = toNumber(value.deltaWeight);

  if (
    !eventType ||
    filteredWeight === null ||
    baselineWeight === null ||
    deltaWeight === null
  ) {
    return null;
  }

  return {
    timestamp: toNumber(value.timestamp) ?? Date.now(),
    eventType,
    filteredWeight,
    baselineWeight,
    deltaWeight,
    reminderActive: toBoolean(value.reminderActive) ?? false,
    systemState: isString(value.systemState) ? value.systemState : eventType,
    weightState: toWeightState(value.weightState) ?? "EVENT_DETECTED"
  };
}

export function parseMessageByType(
  messageType: "weight",
  payload: string
): ParseResult<WeightMessage>;
export function parseMessageByType(
  messageType: "status",
  payload: string
): ParseResult<StatusMessage>;
export function parseMessageByType(
  messageType: "event",
  payload: string
): ParseResult<EventMessage>;
export function parseMessageByType(
  messageType: MessageType,
  payload: string
): ParseResult<WeightMessage> | ParseResult<StatusMessage> | ParseResult<EventMessage> {
  const parsed = parseJson(payload);

  if (!parsed.ok) {
    return parsed;
  }

  if (messageType === "weight") {
    const normalized = normalizeWeightMessage(parsed.data);

    return normalized
      ? { ok: true, data: normalized }
      : { ok: false, error: "WeightMessage 字段不匹配" };
  }

  if (messageType === "status") {
    const normalized = normalizeStatusMessage(parsed.data);

    return normalized
      ? { ok: true, data: normalized }
      : { ok: false, error: "StatusMessage 字段不匹配" };
  }

  if (messageType === "event") {
    const normalized = normalizeEventMessage(parsed.data);

    return normalized
      ? { ok: true, data: normalized }
      : { ok: false, error: "EventMessage 字段不匹配" };
  }

  return {
    ok: false,
    error: "control 主题不应作为入站订阅消息解析"
  };
}
