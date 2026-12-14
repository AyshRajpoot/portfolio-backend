import { Router } from "express";
import { createBackupTicket, downloadBackup, restoreBackup } from "../controllers/backup.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.post("/admin/backup/ticket", requireAuth, createBackupTicket);
router.get("/admin/backup", downloadBackup);
router.post("/admin/backup/restore", requireAuth, restoreBackup);
export default router;
