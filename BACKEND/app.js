import express from "express";
import cors from "cors";
import userRoutes from "./routes/userRoutes.js";
import donorRoutes from "./routes/donorRoutes.js";
import receiverRoutes from "./routes/receiverRoutes.js";
import foodItemRoutes from "./routes/foodItemRoutes.js";
import foodDonationRoutes from "./routes/foodDonationRoutes.js";
import donationRequestRoutes from "./routes/donationRequestRoutes.js";
import donationStatusRoutes from "./routes/donationStatusRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import complaintRoutes from "./routes/complaintRoutes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();

// IMPORTANT: without this, req.body will be undefined
// and Postman POST data never reaches Prisma/database
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded food images: <img src="http://localhost:3000/uploads/xxx.jpg" />
app.use("/uploads", express.static("uploads"));

app.use("/api/users", userRoutes);
app.use("/api/donors", donorRoutes);
app.use("/api/receivers", receiverRoutes);
app.use("/api/food-items", foodItemRoutes);
app.use("/api/food-donations", foodDonationRoutes);
app.use("/api/donation-requests", donationRequestRoutes);
app.use("/api/donation-statuses", donationStatusRoutes);
app.use("/api/admins", adminRoutes);
app.use("/api/complaints", complaintRoutes);

app.get("/", (req, res) => {
  return res.send("hi everyone");
});

// 404 + central error handler (must be last)
app.use(notFound);
app.use(errorHandler);

export default app;
