import cron from "node-cron";
import { processReminders } from "../services/reminder.service.js";
import { downgradeExpiredPlans } from "../services/plan.service.js";

/* Runs every day at 9 AM */
cron.schedule("0 9 * * *", async () => {
  console.log("Running reminder cron");
  try {
    await processReminders();
  } catch (err) {
    console.error("REMINDER CRON ERROR:", err);
  }
});

/* Downgrade expired Pro plans every hour */
cron.schedule("0 * * * *", async () => {
  try {
    await downgradeExpiredPlans();
  } catch (err) {
    console.error("PLAN EXPIRY CRON ERROR:", err);
  }
});
