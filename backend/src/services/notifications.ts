import type { Types } from "mongoose";
import type { NotificationType } from "../constants/domain.js";
import { Notification } from "../models/Notification.js";

export interface CreateNotificationInput {
  userId: Types.ObjectId | string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
}

export async function createNotification(input: CreateNotificationInput) {
  return Notification.create({
    userId: input.userId,
    type: input.type,
    title: input.title,
    message: input.message,
    ...(input.link ? { link: input.link } : {}),
  });
}

export async function createNotifications(inputs: readonly CreateNotificationInput[]) {
  if (inputs.length === 0) {
    return [];
  }

  return Notification.insertMany(
    inputs.map((input) => ({
      userId: input.userId,
      type: input.type,
      title: input.title,
      message: input.message,
      ...(input.link ? { link: input.link } : {}),
    })),
  );
}
