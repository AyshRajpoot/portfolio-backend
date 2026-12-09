import { Router } from "express";
import { login, logout, session, changePassword } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/admin/login", login);
router.post("/admin/logout", logout);
router.get("/admin/session", session);
router.post("/admin/password", requireAuth, changePassword);

export default router;
