import { Router } from "express";
import {
  createProject, updateProject, deleteProject, reorderProjects,
} from "../controllers/project.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/admin/projects", requireAuth, createProject);
router.put("/admin/projects/:id", requireAuth, updateProject);
router.delete("/admin/projects/:id", requireAuth, deleteProject);
router.post("/admin/reorder", requireAuth, (req, res, next) => {
  if (!Array.isArray(req.body?.ids)) {
    return res.status(400).json({ error: "ids array required" });
  }
  if (req.body.type === "projects") return reorderProjects(req, res, next);
  if (req.body.type === "skills") return next(); // skills route me handle hoga
  res.status(400).json({ error: "Invalid type" });
});

export default router;
