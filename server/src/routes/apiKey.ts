import express from "express";
import { createApiKey, listApiKeys, deleteApiKey } from "../controllers/apiKey";
import authorize from "../middlewares/authorization";

const router = express.Router();
router.use(authorize);
router.post("/", createApiKey);
router.get("/", listApiKeys);
router.delete("/:id", deleteApiKey);

export default router;
