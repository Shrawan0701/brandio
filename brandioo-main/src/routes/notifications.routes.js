import { Router } from "express";
import {
  getUnreadCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  registerPushToken,
  sendTestPush,
  unregisterPushToken
} from "../controllers/notifications.controller.js";
import { authRequired } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(authRequired);

router.get("/", listNotifications);
router.get("/unread-count", getUnreadCount);
router.patch("/read-all", markAllNotificationsRead);
router.patch("/:id/read", markNotificationRead);
router.post("/push-token", registerPushToken);
router.delete("/push-token", unregisterPushToken);
router.post("/test-push", sendTestPush);

export default router;
