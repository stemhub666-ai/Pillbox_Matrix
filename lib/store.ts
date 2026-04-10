"use client";

import { create } from "zustand";
import {
  DEBUG_ERROR_LIMIT,
  DEBUG_MESSAGE_LIMIT,
  DEFAULT_MODULE_IDS,
  DEFAULT_USER_ID,
  MAX_EVENT_LOGS,
  MAX_WEIGHT_POINTS,
  MQTT_BROKER_URL
} from "@/lib/config";
import type {
  DebugErrorRecord,
  DebugMessageEnvelope,
  EventMessage,
  ModuleRuntimeState,
  MQTTConnectionState,
  ParsedTopic,
  StatusMessage,
  WeightMessage
} from "@/types/mqtt";

interface PillboxStoreState {
  modules: Record<string, ModuleRuntimeState>;
  connection: MQTTConnectionState;
  inboundMessages: DebugMessageEnvelope[];
  outboundMessages: DebugMessageEnvelope[];
  errors: DebugErrorRecord[];
  ensureModule: (moduleId: string, userId?: string) => void;
  setConnection: (patch: Partial<MQTTConnectionState>) => void;
  recordInbound: (entry: Omit<DebugMessageEnvelope, "id" | "recordedAt">) => void;
  recordOutbound: (entry: Omit<DebugMessageEnvelope, "id" | "recordedAt">) => void;
  recordError: (entry: Omit<DebugErrorRecord, "id" | "recordedAt">) => void;
  upsertWeight: (
    topic: ParsedTopic,
    message: WeightMessage,
    receivedAt: number
  ) => void;
  upsertStatus: (
    topic: ParsedTopic,
    message: StatusMessage,
    receivedAt: number
  ) => void;
  upsertEvent: (
    topic: ParsedTopic,
    message: EventMessage,
    receivedAt: number
  ) => void;
}

function createModuleState(
  moduleId: string,
  userId = DEFAULT_USER_ID
): ModuleRuntimeState {
  return {
    moduleId,
    userId,
    recentEvents: [],
    recentWeights: [],
    online: false
  };
}

function buildDefaultModules(): Record<string, ModuleRuntimeState> {
  return DEFAULT_MODULE_IDS.reduce<Record<string, ModuleRuntimeState>>(
    (accumulator, moduleId) => {
      accumulator[moduleId] = createModuleState(moduleId, DEFAULT_USER_ID);
      return accumulator;
    },
    {}
  );
}

function trimList<T>(items: T[], maxItems: number): T[] {
  return items.slice(0, maxItems);
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2, 10)}`;
}

const initialConnection: MQTTConnectionState = {
  phase: "idle",
  connected: false,
  clientId: "",
  brokerUrl: MQTT_BROKER_URL,
  subscriptions: [],
  reconnectAttempts: 0
};

export const usePillboxStore = create<PillboxStoreState>((set) => ({
  modules: buildDefaultModules(),
  connection: initialConnection,
  inboundMessages: [],
  outboundMessages: [],
  errors: [],

  ensureModule: (moduleId, userId = DEFAULT_USER_ID) =>
    set((state) => {
      if (state.modules[moduleId]) {
        return state;
      }

      return {
        modules: {
          ...state.modules,
          [moduleId]: createModuleState(moduleId, userId)
        }
      };
    }),

  setConnection: (patch) =>
    set((state) => ({
      connection: {
        ...state.connection,
        ...patch
      }
    })),

  recordInbound: (entry) =>
    set((state) => ({
      inboundMessages: trimList(
        [
          {
            ...entry,
            id: makeId("in"),
            recordedAt: Date.now()
          },
          ...state.inboundMessages
        ],
        DEBUG_MESSAGE_LIMIT
      )
    })),

  recordOutbound: (entry) =>
    set((state) => ({
      outboundMessages: trimList(
        [
          {
            ...entry,
            id: makeId("out"),
            recordedAt: Date.now()
          },
          ...state.outboundMessages
        ],
        DEBUG_MESSAGE_LIMIT
      )
    })),

  recordError: (entry) =>
    set((state) => ({
      errors: trimList(
        [
          {
            ...entry,
            id: makeId("error"),
            recordedAt: Date.now()
          },
          ...state.errors
        ],
        DEBUG_ERROR_LIMIT
      )
    })),

  upsertWeight: (topic, message, receivedAt) =>
    set((state) => {
      const currentModule =
        state.modules[topic.moduleId] ?? createModuleState(topic.moduleId, topic.userId);

      return {
        modules: {
          ...state.modules,
          [topic.moduleId]: {
            ...currentModule,
            userId: topic.userId,
            latestWeight: message,
            // 图表数据保持按时间正序，方便直接喂给 Recharts。
            recentWeights: trimList(
              [
                {
                  sourceTimestamp: message.timestamp,
                  receivedAt,
                  filteredWeight: message.filteredWeight,
                  baselineWeight: message.baselineWeight,
                  netLoadWeight: message.netLoadWeight,
                  deltaWeight: message.deltaWeight
                },
                ...currentModule.recentWeights
              ].sort((left, right) => right.receivedAt - left.receivedAt),
              MAX_WEIGHT_POINTS
            )
              .slice()
              .reverse(),
            lastUpdatedAt: receivedAt,
            lastWeightAt: receivedAt,
            lastEventType: currentModule.lastEventType,
            online: true
          }
        }
      };
    }),

  upsertStatus: (topic, message, receivedAt) =>
    set((state) => {
      const currentModule =
        state.modules[topic.moduleId] ?? createModuleState(topic.moduleId, topic.userId);

      return {
        modules: {
          ...state.modules,
          [topic.moduleId]: {
            ...currentModule,
            userId: topic.userId,
            latestStatus: message,
            lastUpdatedAt: receivedAt,
            lastStatusAt: receivedAt,
            online: true
          }
        }
      };
    }),

  upsertEvent: (topic, message, receivedAt) =>
    set((state) => {
      const currentModule =
        state.modules[topic.moduleId] ?? createModuleState(topic.moduleId, topic.userId);

      return {
        modules: {
          ...state.modules,
          [topic.moduleId]: {
            ...currentModule,
            userId: topic.userId,
            // 事件列表保持倒序，详情页可以直接显示最近事件。
            recentEvents: trimList(
              [
                message,
                ...currentModule.recentEvents
              ].sort((left, right) => right.timestamp - left.timestamp),
              MAX_EVENT_LOGS
            ),
            lastUpdatedAt: receivedAt,
            lastEventAt: receivedAt,
            lastEventType: message.eventType,
            online: true
          }
        }
      };
    })
}));

export function getModuleStateSnapshot(moduleId: string): ModuleRuntimeState {
  const moduleState = usePillboxStore.getState().modules[moduleId];
  return moduleState ?? createModuleState(moduleId, DEFAULT_USER_ID);
}
