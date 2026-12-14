import { Router } from "express";
import { getPublicPayload, updateConfig, autoFillSeo } from "../controllers/site.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// public — portfolio live polling
router.get("/config", getPublicPayload);
// admin — section-wise update
router.put("/admin/config", requireAuth, updateConfig);
router.post("/admin/seo/auto-fill", requireAuth, autoFillSeo);

export default router;
