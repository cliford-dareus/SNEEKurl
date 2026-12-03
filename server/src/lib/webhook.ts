import crypto from "crypto";
import Webhook from "../models/webhook";

export const fireWebhooks = async (userId: string, event: string, payload: any) => {
  try {
    const hooks = await Webhook.find({ user: userId, active: true, events: event });
    for (const hook of hooks) {
      const body = JSON.stringify({ event, data: payload, timestamp: new Date().toISOString() });
      const signature = crypto.createHmac("sha256", hook.secret).update(body).digest("hex");

      fetch(hook.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Webhook-Signature": signature,
        },
        body,
      }).catch((err) => console.error("Webhook delivery failed:", err.message));
    }
  } catch (err) {
    console.error("Webhook error:", err);
  }
};
