import express from "express";
import {
  createAdmin,
  getAdmins,
  getAdmin,
  updateAdmin,
  deleteAdmin,
  getPendingUsers,
  approveUser,
  rejectUser,
} from "../controller/adminController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/authorize.js";

const router = express.Router();

// Only admins manage admins + verify accounts
// --- Account verification (admin approves ONCE at registration) ---
// GET /api/admins/pending-users?status=pending&role=donor
router.get(
  "/pending-users",
  protect,
  authorize("admin"),
  getPendingUsers
);
// PUT /api/admins/users/:id/approve
router.put("/users/:id/approve", protect, authorize("admin"), approveUser);
// PUT /api/admins/users/:id/reject
router.put("/users/:id/reject", protect, authorize("admin"), rejectUser);

router.post("/", protect, authorize("admin"), createAdmin);
router.get("/", protect, authorize("admin"), getAdmins);
router.get("/:id", protect, authorize("admin"), getAdmin);
router.put("/:id", protect, authorize("admin"), updateAdmin);
router.delete("/:id", protect, authorize("admin"), deleteAdmin);

export default router;
