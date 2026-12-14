import { Router } from "express";
import { track, listVisits, visitDetail, deleteVisit, deleteAllVisits } from "../controllers/analytics.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/analytics/track", track);
router.get("/admin/analytics", requireAuth, listVisits);
router.delete("/admin/analytics", requireAuth, deleteAllVisits);
router.get("/admin/analytics/:id", requireAuth, visitDetail);
router.delete("/admin/analytics/:id", requireAuth, deleteVisit);

export default router;
