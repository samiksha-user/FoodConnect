import express from "express";
import {
  createDonationStatus,
  getDonationStatuses,
  getDonationStatus,
  updateDonationStatus,
  deleteDonationStatus,
} from "../controller/donationStatusController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/authorize.js";

const router = express.Router();

router.get("/", getDonationStatuses);
router.get("/:id", getDonationStatus);
// Donor <-> receiver update the request timeline directly.
// Admin NOT required (kept as optional moderator role only).
router.post(
  "/",
  protect,
  authorize("donor", "receiver", "admin"),
  createDonationStatus
);
router.put(
  "/:id",
  protect,
  authorize("donor", "receiver", "admin"),
  updateDonationStatus
);
router.delete("/:id", protect, authorize("admin"), deleteDonationStatus);

export default router;
