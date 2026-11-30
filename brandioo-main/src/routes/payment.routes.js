import { Router } from "express";
import {
  upgrade,
  webhook,
  confirmUpgrade,
  checkoutStatus,
  paymentHistory,
  setAutoRenew,
  cancelSubscription
} from "../controllers/payment.controller.js";
import { authRequired } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/upgrade", authRequired, upgrade);
router.post("/webhook", webhook);
router.post("/confirm", authRequired, confirmUpgrade);
router.get("/status/:sessionId", authRequired, checkoutStatus);
router.get("/history", authRequired, paymentHistory);
router.patch("/subscription/auto-renew", authRequired, setAutoRenew);
router.post("/subscription/cancel", authRequired, cancelSubscription);

export default router;
