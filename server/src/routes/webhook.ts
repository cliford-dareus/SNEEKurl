import express from "express";
import { createWebhook, listWebhooks, deleteWebhook } from "../controllers/webhookController";
import authorize from "../middlewares/authorization";

const router = express.Router();
router.use(authorize);
router.post("/", createWebhook);
router.get("/", listWebhooks);
router.delete("/:id", deleteWebhook);

export default router;
