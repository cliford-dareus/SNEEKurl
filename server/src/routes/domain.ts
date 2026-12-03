import express from "express";
import { addDomain, listDomains, verifyDomain, deleteDomain } from "../controllers/domain";
import authorize from "../middlewares/authorization";

const router = express.Router();

router.use(authorize);
router.post("/", addDomain);
router.get("/", listDomains);
router.post("/:id/verify", verifyDomain);
router.delete("/:id", deleteDomain);

export default router;
