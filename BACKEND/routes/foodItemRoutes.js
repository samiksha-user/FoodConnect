import express from "express";
import {
  createFoodItem,
  getFoodItems,
  getFoodItem,
  updateFoodItem,
  deleteFoodItem,
} from "../controller/foodItemController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/authorize.js";

const router = express.Router();

// Public catalogue, admin-only writes
router.get("/", getFoodItems);
router.get("/:id", getFoodItem);
router.post("/", protect, authorize("admin"), createFoodItem);
router.put("/:id", protect, authorize("admin"), updateFoodItem);
router.delete("/:id", protect, authorize("admin"), deleteFoodItem);

export default router;
