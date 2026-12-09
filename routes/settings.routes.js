import { Router } from "express";
import { getSettings, updateSettings, sendTestEmail, testCloudinary } from "../controllers/settings.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/admin/settings", requireAuth, getSettings);
router.put("/admin/settings", requireAuth, updateSettings);
router.post("/admin/settings/test-email", requireAuth, sendTestEmail);
router.post("/admin/settings/test-cloudinary", requireAuth, testCloudinary);

export default router;
