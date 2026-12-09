import { Router } from "express";
import { getPublicPayload, updateConfig } from "../controllers/site.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// public — portfolio live polling
router.get("/config", getPublicPayload);
// admin — section-wise update
router.put("/admin/config", requireAuth, updateConfig);

export default router;
