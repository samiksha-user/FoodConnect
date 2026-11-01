import express from "express";
import {
  createReceiver,
  getReceivers,
  getReceiver,
  updateReceiver,
  deleteReceiver,
} from "../controller/receiverController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/authorize.js";

const router = express.Router();

router.post("/", createReceiver); // public signup profile
router.get("/", getReceivers);
router.get("/:id", getReceiver);
router.put("/:id", protect, updateReceiver);
router.delete("/:id", protect, authorize("admin"), deleteReceiver);

export default router;
