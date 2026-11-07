import express from "express";
import {
  createFoodDonation,
  getFoodDonations,
  getMyFoodDonations,
  getFoodDonation,
  updateFoodDonation,
  deleteFoodDonation,
} from "../controller/foodDonationController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/authorize.js";
import upload from "../middleware/upload.js";
import { requireApproved } from "../middleware/requireApproved.js";

const router = express.Router();

// Public: anyone can browse available food
router.get("/", getFoodDonations);
// Authenticated donor's own donations (must be BEFORE /:id)
router.get(
  "/my",
  protect,
  authorize("donor", "admin"),
  getMyFoodDonations
);
router.get("/:id", getFoodDonation);

// No per-donation admin approval — approval happens only once at
// user registration (login blocks pending/rejected accounts).
// After login, donors act freely.
router.post(
  "/",
  protect,
  requireApproved,
  authorize("donor", "admin"),
  upload.single("image"),
  createFoodDonation
);
router.put(
  "/:id",
  protect,
  authorize("donor", "admin"),
  upload.single("image"),
  updateFoodDonation
);
router.delete(
  "/:id",
  protect,
  authorize("donor", "admin"),
  deleteFoodDonation
);

export default router;
