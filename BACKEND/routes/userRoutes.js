import express from "express";
import {
  createUser,
  loginUser,
  getUsers,
  getUser,
  updateUser,
  deleteUser,
} from "../controller/userController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/authorize.js";

const router = express.Router();

// Public: register + login
router.post("/register", createUser);
router.post("/login", loginUser);
// Backwards-compat: old POST /api/users still registers
router.post("/", createUser);

// Protected
router.get("/", protect, authorize("admin"), getUsers);
router.get("/:id", protect, getUser);
router.put("/:id", protect, updateUser);
router.delete("/:id", protect, authorize("admin"), deleteUser);

export default router;
