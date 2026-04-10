import type { MessageType, ParsedTopic } from "@/types/mqtt";

const TOPIC_PREFIX = "pillbox";
const topicPattern = /^pillbox\/([^/]+)\/([^/]+)\/(weight|status|event|control)$/;

export function buildTopic(
  userId: string,
  moduleId: string,
  messageType: MessageType
): string {
  return [TOPIC_PREFIX, userId, moduleId, messageType].join("/");
}

export function getSubscriptionTopics(userId: string): string[] {
  return [
    buildTopic(userId, "+", "weight"),
    buildTopic(userId, "+", "status"),
    buildTopic(userId, "+", "event")
  ];
}

export function parseTopic(rawTopic: string): ParsedTopic | null {
  const match = topicPattern.exec(rawTopic);

  if (!match) {
    return null;
  }

  const [, userId, moduleId, messageType] = match;

  return {
    rawTopic,
    userId,
    moduleId,
    messageType: messageType as MessageType
  };
}
