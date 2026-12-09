import { Router } from "express";
import authRoutes from "./auth.routes.js";
import siteRoutes from "./site.routes.js";
import projectRoutes from "./project.routes.js";
import skillRoutes from "./skill.routes.js";
import mediaRoutes from "./media.routes.js";
import contactRoutes from "./contact.routes.js";
import cvRoutes from "./cv.routes.js";
import settingsRoutes from "./settings.routes.js";

// ─── API routes — sab /api ke neeche mount hote hain ───

const router = Router();

router.use(authRoutes);
router.use(siteRoutes);
router.use(projectRoutes);
router.use(skillRoutes);
router.use(mediaRoutes);
router.use(contactRoutes);
router.use(cvRoutes);
router.use(settingsRoutes);

export default router;
