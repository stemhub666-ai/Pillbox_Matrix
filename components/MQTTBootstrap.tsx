"use client";

import { useEffect } from "react";
import { mqttClient } from "@/lib/mqtt-client";
import { usePillboxStore } from "@/lib/store";

export default function MQTTBootstrap() {
  useEffect(() => {
    // 在根布局只初始化一次 MQTT 连接，避免页面间切换时重复订阅。
    mqttClient.connect().catch((error) => {
      usePillboxStore.getState().recordError({
        message: error instanceof Error ? error.message : "MQTT 初始化失败"
      });
    });
  }, []);

  return null;
}
