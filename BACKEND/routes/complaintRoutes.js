import express from "express";
import {
  createComplaint,
  getComplaints,
  getMyComplaints,
  getComplaint,
  updateComplaint,
  deleteComplaint,
} from "../controller/complaintController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/authorize.js";

const router = express.Router();

// Any logged-in user can file a complaint; only admin can list/update/close
router.post("/", protect, createComplaint);
router.get("/my", protect, getMyComplaints);
router.get("/:id", protect, getComplaint);
router.get("/", protect, authorize("admin"), getComplaints);
router.put("/:id", protect, authorize("admin"), updateComplaint);
router.delete("/:id", protect, authorize("admin"), deleteComplaint);

export default router;
