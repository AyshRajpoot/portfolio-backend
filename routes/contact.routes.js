import { Router } from "express";
import {
  submitMessage, listMessages, getMessage, markMessageRead, deleteMessage,
} from "../controllers/contact.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// public — portfolio contact form
router.post("/contact", submitMessage);

// admin — inbox
router.get("/admin/messages", requireAuth, listMessages);
router.get("/admin/messages/:id", requireAuth, getMessage);
router.put("/admin/messages/:id", requireAuth, markMessageRead);
router.delete("/admin/messages/:id", requireAuth, deleteMessage);

export default router;
