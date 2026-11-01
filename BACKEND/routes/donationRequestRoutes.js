import express from "express";
import {
  createDonationRequest,
  getDonationRequests,
  getMyDonationRequests,
  getDonationRequest,
  updateDonationRequest,
  deleteDonationRequest,
} from "../controller/donationRequestController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/authorize.js";

const router = express.Router();

// All request routes need login.
// Approval happens only once at user registration (login blocks
// pending/rejected). After login, receiver <-> donor interact freely.
router.get("/", protect, getDonationRequests);
router.get("/my", protect, getMyDonationRequests);
router.get("/:id", protect, getDonationRequest);
router.post(
  "/",
  protect,
  authorize("receiver", "admin"),
  createDonationRequest
);
router.put("/:id", protect, updateDonationRequest);
router.delete("/:id", protect, deleteDonationRequest);

export default router;
