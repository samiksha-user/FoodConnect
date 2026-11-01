import express from "express";
import {
  createDonor,
  getDonors,
  getDonor,
  updateDonor,
  deleteDonor,
} from "../controller/donorController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/authorize.js";

const router = express.Router();

router.post("/", createDonor); // public signup profile
router.get("/", getDonors);
router.get("/:id", getDonor);
router.put("/:id", protect, updateDonor);
router.delete("/:id", protect, authorize("admin"), deleteDonor);

export default router;
