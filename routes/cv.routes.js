import { Router } from "express";
import { getPublicCv, getAdminCv, updateCv } from "../controllers/cv.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// public — /cv page ka data
router.get("/cv", getPublicCv);
// admin — CV builder get/update
router.get("/admin/cv", requireAuth, getAdminCv);
router.put("/admin/cv", requireAuth, updateCv);

export default router;
