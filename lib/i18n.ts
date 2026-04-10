"use client";

import { getCurrentLanguage } from "@/lib/app-settings";
import type { AppLanguage } from "@/types/app";

const translations = {
  "zh-CN": {
    home: "首页",
    devices: "设备",
    settings: "设置",
    debug: "调试",
    connected: "已连接",
    offline: "离线",
    dashboardTitle: "健康用药总览",
    dashboardDescription:
      "首页聚焦健康摘要，详细重量曲线、提醒设置与事件记录已拆分到模块详情页。",
    productStructure:
      "这是一套 PWA App。首页负责总览与状态摘要；模块详情页负责重量、曲线、提醒配置与日志；设置页负责设备与语言；Debug 页负责联调排障。",
    moduleTotal: "模块总数",
    onlineModules: "在线模块",
    mqttStatus: "MQTT 状态",
    devicesTitle: "我的设备",
    devicesDescription:
      "设备页集中展示所有药盒模块。首页只负责摘要，避免页面过长。",
    settingsTitle: "应用设置",
    settingsDescription:
      "在这里设置用户、语言和设备列表。设备列表将直接影响首页与设备页显示。",
    userId: "用户 ID",
    language: "语言",
    addDevice: "添加设备",
    displayName: "显示名称",
    moduleId: "模块 ID",
    saveSettings: "保存设置",
    currentDevices: "当前设备",
    noDevices: "尚未添加设备",
    open: "打开",
    module: "模块",
    moduleDetail: "模块详情",
    moduleDetailDescription:
      "这里集中展示重量曲线、提醒时间、设备状态与事件日志，保持首页更轻量。",
    openModuleDetail: "打开模块详情",
    openModuleDescription:
      "首页只保留健康总览，曲线、调试和提醒配置已分流到详情页。",
    reminderPlan: "提醒计划",
    notEnabled: "未启用",
    activeReminder: "当前提醒",
    running: "运行中",
    stopped: "关闭",
    onlineStatus: "在线状态",
    recentEvent: "最近事件",
    weightOverview: "重量概览",
    connectionStatus: "连接状态"
  },
  "en-US": {
    home: "Home",
    devices: "Devices",
    settings: "Settings",
    debug: "Debug",
    connected: "Connected",
    offline: "Offline",
    dashboardTitle: "Medication Health Overview",
    dashboardDescription:
      "Home focuses on health summary. Weight charts, reminder setup, and event records live in module detail pages.",
    productStructure:
      "This is a PWA app. Home shows summary cards, module detail shows charts and reminders, Settings manages devices and language, and Debug is for diagnostics.",
    moduleTotal: "Modules",
    onlineModules: "Online",
    mqttStatus: "MQTT",
    devicesTitle: "My Devices",
    devicesDescription:
      "The devices page shows all pillbox modules in one place, keeping the home screen short.",
    settingsTitle: "App Settings",
    settingsDescription:
      "Configure user, language, and device list here. The device list drives Home and Devices pages.",
    userId: "User ID",
    language: "Language",
    addDevice: "Add Device",
    displayName: "Display Name",
    moduleId: "Module ID",
    saveSettings: "Save Settings",
    currentDevices: "Current Devices",
    noDevices: "No devices yet",
    open: "Open",
    module: "Module",
    moduleDetail: "Module Detail",
    moduleDetailDescription:
      "Weight charts, reminder schedules, device state, and event logs are grouped here to keep the home screen lighter.",
    openModuleDetail: "Open Module Detail",
    openModuleDescription:
      "Home keeps a health-style summary while charts, debug, and reminder configuration stay in detail pages.",
    reminderPlan: "Reminder Plan",
    notEnabled: "Not Enabled",
    activeReminder: "Reminder State",
    running: "Running",
    stopped: "Stopped",
    onlineStatus: "Connectivity",
    recentEvent: "Latest Event",
    weightOverview: "Weight Overview",
    connectionStatus: "Connection"
  }
} as const;

export type TranslationKey = keyof (typeof translations)["zh-CN"];

export function translate(
  key: TranslationKey,
  language: AppLanguage = getCurrentLanguage()
): string {
  return translations[language][key] ?? translations["zh-CN"][key];
}
