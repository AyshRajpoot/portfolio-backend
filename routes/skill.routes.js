import { Router } from "express";
import {
  createSkill, updateSkill, deleteSkill, reorderSkills,
} from "../controllers/skill.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/admin/skills", requireAuth, createSkill);
router.put("/admin/skills/:id", requireAuth, updateSkill);
router.delete("/admin/skills/:id", requireAuth, deleteSkill);
// reorder ke liye combined endpoint project.routes me hai — yahan skills type:
router.post("/admin/reorder", requireAuth, (req, res, next) => {
  if (req.body?.type === "skills") return reorderSkills(req, res, next);
  next(); // projects type project.routes handle karega
});

export default router;
