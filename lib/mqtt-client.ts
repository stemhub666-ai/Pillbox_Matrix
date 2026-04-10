"use client";

import mqtt from "mqtt";
import type { IClientOptions, MqttClient } from "mqtt";
import { getCurrentUserId } from "@/lib/app-settings";
import { MQTT_BROKER_URL } from "@/lib/config";
import { parseMessageByType } from "@/lib/message-parser";
import { usePillboxStore } from "@/lib/store";
import { buildTopic, getSubscriptionTopics, parseTopic } from "@/lib/topic-utils";
import type { ControlMessage } from "@/types/mqtt";

class PillboxMqttClient {
  private client: MqttClient | null = null;
  private isBootstrapped = false;
  private connectPromise: Promise<void> | null = null;
  private reconnectAttempts = 0;
  private connectTimeoutHandle: number | null = null;
  private activeUserId = getCurrentUserId();

  async connect(userId = getCurrentUserId()): Promise<void> {
    if (typeof window === "undefined") {
      return;
    }

    if (this.client && !this.client.disconnected && this.activeUserId === userId) {
      return;
    }

    if (this.activeUserId !== userId) {
      this.disconnect();
    }

    if (this.connectPromise) {
      return this.connectPromise;
    }

    this.connectPromise = this.initialize(userId).finally(() => {
      this.connectPromise = null;
    });

    return this.connectPromise;
  }

  private async initialize(userId: string): Promise<void> {
    if (this.isBootstrapped) {
      return;
    }

    const clientId = `pillpilot_${Date.now()}_${Math.random()
      .toString(16)
      .slice(2, 10)}`;

    const options: IClientOptions = {
      clientId,
      clean: true,
      reconnectPeriod: 3000,
      connectTimeout: 10000,
      keepalive: 30,
      protocolVersion: 4,
      resubscribe: true
    };

    const store = usePillboxStore.getState();
    const topics = getSubscriptionTopics(userId);
    this.activeUserId = userId;

    store.setConnection({
      phase: "connecting",
      connected: false,
      clientId,
      brokerUrl: MQTT_BROKER_URL,
      subscriptions: topics
    });

    this.client = mqtt.connect(MQTT_BROKER_URL, options);
    this.isBootstrapped = true;
    this.startConnectWatchdog();

    this.client.on("connect", () => {
      this.clearConnectWatchdog();
      this.reconnectAttempts = 0;
      usePillboxStore.getState().setConnection({
        phase: "connected",
        connected: true,
        reconnectAttempts: 0,
        lastConnectedAt: Date.now(),
        lastError: undefined
      });

      this.client?.subscribe(topics, (error) => {
        if (error) {
          usePillboxStore.getState().recordError({
            message: `订阅失败：${error.message}`
          });
          usePillboxStore.getState().setConnection({
            lastError: error.message
          });
        }
      });
    });

    this.client.on("reconnect", () => {
      this.startConnectWatchdog();
      this.reconnectAttempts += 1;
      usePillboxStore.getState().setConnection({
        phase: "reconnecting",
        connected: false,
        reconnectAttempts: this.reconnectAttempts
      });
    });

    this.client.on("offline", () => {
      this.clearConnectWatchdog();
      usePillboxStore.getState().setConnection({
        phase: "offline",
        connected: false
      });
    });

    this.client.on("close", () => {
      this.clearConnectWatchdog();
      usePillboxStore.getState().setConnection({
        phase: "offline",
        connected: false
      });
    });

    this.client.on("error", (error) => {
      this.clearConnectWatchdog();
      usePillboxStore.getState().recordError({
        message: `MQTT 错误：${error.message}`
      });
      usePillboxStore.getState().setConnection({
        phase: "error",
        connected: false,
        lastError: error.message
      });
    });

    this.client.on("message", (topic, payloadBuffer) => {
      const payload = payloadBuffer.toString();
      const parsedTopic = parseTopic(topic);

      usePillboxStore.getState().recordInbound({
        direction: "inbound",
        topic,
        payload,
        moduleId: parsedTopic?.moduleId,
        messageType: parsedTopic?.messageType
      });

      if (!parsedTopic) {
        usePillboxStore.getState().recordError({
          message: "收到不符合规范的 topic",
          topic,
          payload
        });
        return;
      }

      const receivedAt = Date.now();

      if (parsedTopic.messageType === "weight") {
        // 按 topic 类型分别解析，避免 event / status / weight 的到达顺序互相影响。
        const parsedMessage = parseMessageByType("weight", payload);

        if (!parsedMessage.ok) {
          usePillboxStore.getState().recordError({
            message: parsedMessage.error,
            topic,
            payload
          });
          return;
        }

        usePillboxStore.getState().upsertWeight(parsedTopic, parsedMessage.data, receivedAt);
        return;
      }

      if (parsedTopic.messageType === "status") {
        const parsedMessage = parseMessageByType("status", payload);

        if (!parsedMessage.ok) {
          usePillboxStore.getState().recordError({
            message: parsedMessage.error,
            topic,
            payload
          });
          return;
        }

        usePillboxStore.getState().upsertStatus(parsedTopic, parsedMessage.data, receivedAt);
        return;
      }

      if (parsedTopic.messageType === "event") {
        const parsedMessage = parseMessageByType("event", payload);

        if (!parsedMessage.ok) {
          usePillboxStore.getState().recordError({
            message: parsedMessage.error,
            topic,
            payload
          });
          return;
        }

        usePillboxStore.getState().upsertEvent(parsedTopic, parsedMessage.data, receivedAt);
      }
    });
  }

  private startConnectWatchdog(): void {
    this.clearConnectWatchdog();

    this.connectTimeoutHandle = window.setTimeout(() => {
      if (!this.client?.connected) {
        const message =
          "MQTT WebSocket 连接超时，浏览器侧未能在 10 秒内建立连接";
        usePillboxStore.getState().recordError({
          message
        });
        usePillboxStore.getState().setConnection({
          phase: "error",
          connected: false,
          lastError: message
        });
      }
    }, 10000);
  }

  private clearConnectWatchdog(): void {
    if (this.connectTimeoutHandle !== null) {
      window.clearTimeout(this.connectTimeoutHandle);
      this.connectTimeoutHandle = null;
    }
  }

  async publishControl(
    moduleId: string,
    payload: ControlMessage,
    userId = getCurrentUserId()
  ): Promise<void> {
    if (!this.client || !this.client.connected) {
      const errorMessage = "MQTT 当前未连接，无法发送 control 指令";
      usePillboxStore.getState().recordError({
        message: errorMessage,
        topic: buildTopic(userId, moduleId, "control"),
        payload: JSON.stringify(payload)
      });
      throw new Error(errorMessage);
    }

    const topic = buildTopic(userId, moduleId, "control");
    const serialized = JSON.stringify(payload);

    await new Promise<void>((resolve, reject) => {
      this.client?.publish(
        topic,
        serialized,
        {
          qos: 0,
          retain: false
        },
        (error) => {
          if (error) {
            reject(error);
            return;
          }

          resolve();
        }
      );
    });

    usePillboxStore.getState().recordOutbound({
      direction: "outbound",
      topic,
      payload: serialized,
      moduleId,
      messageType: "control"
    });
  }

  disconnect(): void {
    this.clearConnectWatchdog();
    this.client?.end(true);
    this.client = null;
    this.isBootstrapped = false;
  }
}

export const mqttClient = new PillboxMqttClient();
