import {
  listNotificationsDB,
  markAllNotificationsReadDB,
  markNotificationReadDB,
  unreadCountDB
} from "../services/notification.service.js";
import {
  registerPushTokenDB,
  sendPushToUser,
  unregisterPushTokenDB
} from "../services/push.service.js";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const listNotifications = async (req, res) => {
  try {
    const notifications = await listNotificationsDB(req.user.id, req.query.limit, req.query.before);
    res.json({ notifications });
  } catch (err) {
    console.error("LIST NOTIFICATIONS ERROR:", err);
    res.status(500).json({ message: "Could not load notifications" });
  }
};

export const getUnreadCount = async (req, res) => {
  try {
    const count = await unreadCountDB(req.user.id);
    res.json({ count });
  } catch (err) {
    console.error("UNREAD NOTIFICATIONS ERROR:", err);
    res.status(500).json({ message: "Could not load notifications" });
  }
};

export const markNotificationRead = async (req, res) => {
  try {
    if (!uuidPattern.test(req.params.id || "")) {
      return res.status(400).json({ message: "Invalid notification id" });
    }

    const notification = await markNotificationReadDB(req.user.id, req.params.id);
    if (!notification) return res.status(404).json({ message: "Notification not found" });

    res.json(notification);
  } catch (err) {
    console.error("READ NOTIFICATION ERROR:", err);
    res.status(500).json({ message: "Could not update notification" });
  }
};

export const markAllNotificationsRead = async (req, res) => {
  try {
    const updated = await markAllNotificationsReadDB(req.user.id);
    res.json({ updated });
  } catch (err) {
    console.error("READ ALL NOTIFICATIONS ERROR:", err);
    res.status(500).json({ message: "Could not update notifications" });
  }
};

export const registerPushToken = async (req, res) => {
  try {
    const { token, platform, deviceName } = req.body || {};
    const saved = await registerPushTokenDB(req.user.id, { token, platform, deviceName });
    res.json({ registered: true, pushToken: saved });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    console.error("REGISTER PUSH TOKEN ERROR:", err);
    res.status(500).json({ message: "Could not register push notifications" });
  }
};

export const unregisterPushToken = async (req, res) => {
  try {
    const token = req.body?.token || req.query?.token;
    const removed = await unregisterPushTokenDB(req.user.id, token);
    res.json({ unregistered: true, removed });
  } catch (err) {
    console.error("UNREGISTER PUSH TOKEN ERROR:", err);
    res.status(500).json({ message: "Could not unregister push notifications" });
  }
};

export const sendTestPush = async (req, res) => {
  try {
    const result = await sendPushToUser(req.user.id, {
      title: "Brandio Push Active",
      body: "Instant reminders for deal payments, deliverables, and inbound brand leads are enabled.",
      data: { actionUrl: "/notifications", type: "test_push" }
    });
    res.json(result);
  } catch (err) {
    console.error("TEST PUSH ERROR:", err);
    res.status(500).json({ message: "Could not send test push notification" });
  }
};
