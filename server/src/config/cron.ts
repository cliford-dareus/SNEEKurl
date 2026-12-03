import cron from "node-cron";
import mongoose from "mongoose";
import Short from "../models/short";

const cron_job = async () => {
    cron.schedule("*/1 * * * *", async () => {
        if (mongoose.connection.readyState !== 1) {
            return;
        }
        try {
            console.log("Cleaning up expired short URLs...");
            const expiredUrls = await Short.find({
                expired_in: { $lt: new Date() },
            });

            if (expiredUrls.length > 0) {
                await Short.deleteMany({ _id: { $in: expiredUrls.map((url) => url._id) } });
            }
            console.log(`Deleted ${expiredUrls.length} expired short URLs.`);
        } catch (err: any) {
            console.warn("[cron] Cleanup skipped:", err?.message || err);
        }
    });
};

export default cron_job;
