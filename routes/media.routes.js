import { Router } from "express";
import multer from "multer";
import {
  listMedia, uploadMedia, deleteMedia, serveMedia,
} from "../controllers/media.controller.js";
import { requireAuth } from "../middleware/auth.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

const router = Router();

// public — uploaded file serve (?download=1 = attachment)
router.get("/media/:id", serveMedia);

// admin — media library
router.get("/admin/media", requireAuth, listMedia);
router.post("/admin/media", requireAuth, upload.single("file"), uploadMedia);
router.delete("/admin/media/:id", requireAuth, deleteMedia);

export default router;
