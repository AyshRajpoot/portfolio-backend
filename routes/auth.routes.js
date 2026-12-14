import { Router } from "express";
import { login, verifyTwoFactor, logout, session, changePassword, twoFactorStatus, setupTwoFactor, enableTwoFactor, disableTwoFactor } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/admin/login", login);
router.post("/admin/login/2fa", verifyTwoFactor);
router.post("/admin/logout", logout);
router.get("/admin/session", session);
router.post("/admin/password", requireAuth, changePassword);
router.get("/admin/2fa", requireAuth, twoFactorStatus);
router.post("/admin/2fa/setup", requireAuth, setupTwoFactor);
router.post("/admin/2fa/enable", requireAuth, enableTwoFactor);
router.post("/admin/2fa/disable", requireAuth, disableTwoFactor);

export default router;
