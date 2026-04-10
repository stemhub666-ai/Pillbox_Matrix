export type WeightState =
  | "IDLE"
  | "TOUCH"
  | "EVENT_DETECTED"
  | "STABLE_AGAIN";

export type SupplyState = "normal" | "low";

export type EventType = "dose_taken" | "low_supply" | "abnormal_change";

export type MessageType = "weight" | "status" | "event" | "control";

export interface WeightMessage {
  timestamp: number;
  rawWeight: number;
  batchMeanWeight: number;
  medianWeight: number;
  filteredWeight: number;
  baselineWeight: number;
  deltaWeight: number;
  netLoadWeight: number;
  supplyState: SupplyState;
  weightState: WeightState;
  reminderActive: boolean;
}

export interface StatusMessage {
  wifiConnected: boolean;
  mqttConnected: boolean;
  ip: string;
  rssi: number;
  uptime: number;
  freeHeap: number;
  reminderActive: boolean;
  controlTopic: string;
}

export interface EventMessage {
  timestamp: number;
  eventType: EventType;
  filteredWeight: number;
  baselineWeight: number;
  deltaWeight: number;
  reminderActive: boolean;
  systemState: string;
  weightState: WeightState;
}

export interface ControlMessage {
  reminderActive?: boolean;
  windowMs?: number;
  clearLowSupply?: boolean;
}

export interface RecentWeightPoint {
  sourceTimestamp: number;
  receivedAt: number;
  filteredWeight: number;
  baselineWeight: number;
  netLoadWeight: number;
  deltaWeight: number;
}

export interface ParsedTopic {
  rawTopic: string;
  userId: string;
  moduleId: string;
  messageType: MessageType;
}

export interface ModuleRuntimeState {
  moduleId: string;
  userId: string;
  latestWeight?: WeightMessage;
  latestStatus?: StatusMessage;
  recentEvents: EventMessage[];
  recentWeights: RecentWeightPoint[];
  lastUpdatedAt?: number;
  lastWeightAt?: number;
  lastStatusAt?: number;
  lastEventAt?: number;
  lastEventType?: EventType;
  online: boolean;
}

export type MQTTConnectionPhase =
  | "idle"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "offline"
  | "error";

export interface MQTTConnectionState {
  phase: MQTTConnectionPhase;
  connected: boolean;
  clientId: string;
  brokerUrl: string;
  subscriptions: string[];
  reconnectAttempts: number;
  lastConnectedAt?: number;
  lastError?: string;
}

export interface DebugMessageEnvelope {
  id: string;
  direction: "inbound" | "outbound";
  topic: string;
  payload: string;
  recordedAt: number;
  moduleId?: string;
  messageType?: MessageType;
}

export interface DebugErrorRecord {
  id: string;
  message: string;
  topic?: string;
  payload?: string;
  recordedAt: number;
}

export interface ReminderSchedule {
  moduleId: string;
  enabled: boolean;
  time: string;
  windowMs: number;
  lastTriggeredDate?: string;
  lastAttemptKey?: string;
}
