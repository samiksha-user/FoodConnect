
import prisma from "../DB/db.config.mjs";
import { uploadFile } from "../services/storage.service.js";
import { sendNewPostEmail } from "../services/mail.service.js";
import {
  expireDueDonations,
  isExpired,
  parseExpiryDate,
} from "../services/foodStatusService.js";

// CREATE
// Donor ID comes from the logged-in user.
// Admins may pass donorId explicitly.
export const createFoodDonation = async (req, res, next) => {
  try {
    const data = { ...req.body };

    // --------------------------------------------------
    // Coerce FormData strings (multipart gives all strings)
    // --------------------------------------------------
    if (data.quantity !== undefined && data.quantity !== "") {
      const q = Number(data.quantity);
      if (Number.isNaN(q)) {
        return res.status(400).json({ message: "Invalid quantity" });
      }
      data.quantity = Math.trunc(q);
    } else {
      delete data.quantity;
    }
    // Empty-string optionals should be omitted, not stored as ""
    for (const k of ["foodType", "description", "location", "image", "status", "category", "unit"]) {
      if (data[k] === "") delete data[k];
    }
    if (data.pickupTime) {
      const pt = new Date(data.pickupTime);
      if (isNaN(pt.getTime())) {
        return res.status(400).json({
          message: "Invalid pickupTime. Use format YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss",
        });
      }
      data.pickupTime = pt;
    }

    // --------------------------------------------------
    // Upload image
    // --------------------------------------------------
    if (req.file) {
      try {
        const uploaded = await uploadFile(
          req.file.buffer,
          req.file.originalname
        );

        data.image = uploaded.url;
      } catch (uploadError) {
        console.error("Image upload failed:", uploadError.message);
        return res.status(400).json({
          message: "Image upload failed. Try again or post without an image.",
        });
      }
    }

    // --------------------------------------------------
    // Remove ID because Prisma should generate it
    // --------------------------------------------------
    delete data.id;

    // --------------------------------------------------
    // Convert itemId
    // --------------------------------------------------
    if (data.itemId) {
      data.itemId = Number(data.itemId);

      if (Number.isNaN(data.itemId)) {
        return res.status(400).json({
          message: "Invalid itemId",
        });
      }
    }

    // --------------------------------------------------
    // Validate expiryDate
    // --------------------------------------------------
    if (data.expiryDate) {
      const expiryDate = parseExpiryDate(data.expiryDate);

      if (!expiryDate) {
        return res.status(400).json({
          message:
            "Invalid expiryDate. Use format YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss",
        });
      }

      data.expiryDate = expiryDate;
    }

    // guestDate is accepted but NOT a DB column — validate then drop it
    // so Prisma never sees an unknown argument (which caused 500s).
    if (data.guestDate) {
      const guestDate = new Date(data.guestDate);

      if (isNaN(guestDate.getTime())) {
        return res.status(400).json({
          message:
            "Invalid guestDate. Use format YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss",
        });
      }
    }

    // --------------------------------------------------
    // Resolve donorId
    // --------------------------------------------------
    let donorId;

    if (req.user?.role === "donor") {
      // Donor ID comes from logged-in user
      donorId = Number(req.user.id);
    } else if (req.user?.role === "admin" && data.donorId) {
      // Admin can specify donor
      donorId = Number(data.donorId);
    } else if (data.donorId) {
      donorId = Number(data.donorId);
    }

    if (!donorId || Number.isNaN(donorId)) {
      return res.status(400).json({
        message: "donorId is required (derived from logged-in donor)",
      });
    }

    data.donorId = donorId;

    // --------------------------------------------------
    // Ensure Donor profile exists
    // --------------------------------------------------
    let donor = await prisma.donor.findUnique({
      where: {
        id: donorId,
      },
    });

    if (!donor) {
      const owner = await prisma.user.findUnique({
        where: {
          id: donorId,
        },
      });

      if (!owner) {
        return res.status(400).json({
          message: `Donor profile not found for donorId=${donorId}. No such user exists.`,
        });
      }

      donor = await prisma.donor.create({
        data: {
          id: donorId,
        },
      });
    }

    // --------------------------------------------------
    // FoodItem information
    // --------------------------------------------------
    const foodNameRaw = (data.foodName || "").toString().trim();

    const categoryForItem = data.category || data.foodType || null;

    const unitForItem = data.unit || null;

    // --------------------------------------------------
    // Function to create FoodItem
    // --------------------------------------------------
    const createItemForDonation = async () => {
      return prisma.foodItem.create({
        data: {
          name: foodNameRaw,
          category: categoryForItem,
          unit: unitForItem,
        },
      });
    };

    // --------------------------------------------------
    // Handle itemId
    // --------------------------------------------------
    if (data.itemId && !Number.isNaN(Number(data.itemId))) {
      data.itemId = Number(data.itemId);

      const item = await prisma.foodItem.findUnique({
        where: {
          id: data.itemId,
        },
      });

      if (!item) {
        // If itemId does not exist, create a new FoodItem
        if (!foodNameRaw) {
          return res.status(400).json({
            message: `FoodItem not found for itemId=${data.itemId}. Omit itemId and send foodName to auto-create it.`,
          });
        }

        const fallback = await createItemForDonation();

        data.itemId = fallback.id;
      }

      // Existing item found, so reuse it.
    } else {
      // --------------------------------------------------
      // No itemId -> create new FoodItem
      // --------------------------------------------------
      if (!foodNameRaw) {
        return res.status(400).json({
          message:
            "foodName is required (e.g. { foodName: 'Rice', foodType: 'Grains', unit: 'kg' })",
        });
      }

      const item = await createItemForDonation();

      data.itemId = item.id;
    }

    // --------------------------------------------------
    // Remove helper / unknown fields (not in Prisma schema).
    // guestDate, category, unit must never reach Prisma or it
    // throws "Unknown argument" -> 500 via errorHandler.
    // --------------------------------------------------
    delete data.category;
    delete data.unit;
    delete data.guestDate;

    // --------------------------------------------------
    // Default status
    // --------------------------------------------------
    delete data.status;
    data.status = isExpired(data.expiryDate) ? "expired" : "available";

    // --------------------------------------------------
    // CREATE FOOD DONATION
    // --------------------------------------------------
    const donation = await prisma.foodDonation.create({
      data,
    });

    // Notify approved receivers by email. Mail failures must not block the post.
    if (donation.status === "available") {
      try {
        const receivers = await prisma.user.findMany({
          where: { role: "receiver", status: "approved" },
          select: { name: true, email: true },
        });

        const postUrl =
          (process.env.FRONTEND_URL || "http://localhost:5173") +
          "/food/" +
          donation.id;

        for (const receiver of receivers) {
          if (!receiver.email) continue;

          await sendNewPostEmail({
            to: receiver.email,
            receiverName: receiver.name,
            donorName: donor?.businessName,
            foodName: donation.foodName,
            quantity: donation.quantity,
            location: donation.location,
            expiryDate: donation.expiryDate,
            pickupTime: donation.pickupTime,
            postUrl,
          });
        }
      } catch (mailError) {
        console.error("New post receiver email failed:", mailError.message);
      }
    }

    res.status(201).json(donation);
  } catch (error) {
    next(error);
  }
};

// ======================================================
// READ ALL
// ======================================================

export const getFoodDonations = async (req, res, next) => {
  try {
    await expireDueDonations();

    if (String(req.query.status || "").toLowerCase() === "cancelled") {
      return res.json([]);
    }

    const where = {
      status: req.query.status || { not: "cancelled" },
    };

    if (req.query.donorId) {
      where.donorId = Number(req.query.donorId);
    }

    if (req.query.itemId) {
      where.itemId = Number(req.query.itemId);
    }

    const donations = await prisma.foodDonation.findMany({
      where,

      include: {
        item: true,
        donor: true,
      },

      orderBy: {
        id: "desc",
      },
    });

    res.json(donations);
  } catch (error) {
    next(error);
  }
};

// ======================================================
// READ MY FOOD DONATIONS
// ======================================================

export const getMyFoodDonations = async (req, res, next) => {
  try {
    await expireDueDonations();

    const donations = await prisma.foodDonation.findMany({
      where: {
        donorId: Number(req.user.id),
      },

      include: {
        item: true,
        requests: true,
      },

      orderBy: {
        id: "desc",
      },
    });

    res.json(donations);
  } catch (error) {
    next(error);
  }
};

// ======================================================
// READ ONE
// ======================================================

export const getFoodDonation = async (req, res, next) => {
  try {
    await expireDueDonations();

    const id=Number(req.params.id);
    
    const donation = await prisma.foodDonation.findUnique({
      where: {
        id: Number(req.params.id),
      },

      include: {
        item: true,
        donor:{
            include:{
              user:{
                select:{
                  name:true,
                }
              }
            }
        } ,
        requests: true,
      },
    });

    if (!donation || donation.status === "cancelled") {
      return res.status(404).json({
        message: "FoodDonation not found",
      });
    }

    res.json(donation);
  } catch (error) {
    next(error);
  }
};

// ======================================================
// UPDATE
// ======================================================

export const updateFoodDonation = async (req, res, next) => {
  try {
    await expireDueDonations();

    // --------------------------------------------------
    // Find existing donation
    // --------------------------------------------------
    const existing = await prisma.foodDonation.findUnique({
      where: {
        id: Number(req.params.id),
      },
    });

    if (!existing) {
      return res.status(404).json({
        message: "FoodDonation not found",
      });
    }

    // --------------------------------------------------
    // Donor can update only own donation
    // --------------------------------------------------
    if (
      req.user?.role === "donor" &&
      existing.donorId !== Number(req.user.id)
    ) {
      return res.status(403).json({
        message: "Forbidden: you can only edit your own donations",
      });
    }

    if (existing.status !== "available") {
      return res.status(409).json({
        message: "Only available donations can be edited",
      });
    }

    const data = { ...req.body };

    // --------------------------------------------------
    // Coerce FormData strings
    // --------------------------------------------------
    if (data.quantity !== undefined && data.quantity !== "") {
      const q = Number(data.quantity);
      if (Number.isNaN(q)) {
        return res.status(400).json({ message: "Invalid quantity" });
      }
      data.quantity = Math.trunc(q);
    } else if (data.quantity === "") {
      delete data.quantity;
    }
    if (data.itemId !== undefined && data.itemId !== "") data.itemId = Number(data.itemId);
    if (data.donorId !== undefined && data.donorId !== "") data.donorId = Number(data.donorId);
    if (data.pickupTime) {
      const pt = new Date(data.pickupTime);
      if (isNaN(pt.getTime())) {
        return res.status(400).json({ message: "Invalid pickupTime" });
      }
      data.pickupTime = pt;
    }

    // --------------------------------------------------
    // Never update donation ID
    // --------------------------------------------------
    delete data.id;

    // --------------------------------------------------
    // Upload new image
    // --------------------------------------------------
    if (req.file) {
      try {
        const uploaded = await uploadFile(
          req.file.buffer,
          req.file.originalname
        );

        data.image = uploaded.url;
      } catch (uploadError) {
        console.error("Image upload failed:", uploadError.message);
        return res.status(400).json({
          message: "Image upload failed. Try again or post without an image.",
        });
      }
    }

    // --------------------------------------------------
    // Donor cannot change ownership
    // --------------------------------------------------
    if (req.user?.role !== "admin") {
      delete data.donorId;
    } else if (data.donorId) {
      data.donorId = Number(data.donorId);

      if (Number.isNaN(data.donorId)) {
        return res.status(400).json({
          message: "Invalid donorId",
        });
      }

      const newOwner = await prisma.donor.findUnique({
        where: {
          id: data.donorId,
        },
      });

      if (!newOwner) {
        return res.status(400).json({
          message: `Donor profile not found for donorId=${data.donorId}`,
        });
      }
    }

    // --------------------------------------------------
    // Validate itemId
    // --------------------------------------------------
    if (data.itemId) {
      data.itemId = Number(data.itemId);

      if (Number.isNaN(data.itemId)) {
        return res.status(400).json({
          message: "Invalid itemId",
        });
      }

      const item = await prisma.foodItem.findUnique({
        where: {
          id: data.itemId,
        },
      });

      if (!item) {
        return res.status(400).json({
          message: `FoodItem not found for itemId=${data.itemId}`,
        });
      }
    }

    // --------------------------------------------------
    // Validate expiryDate
    // --------------------------------------------------
    if (data.expiryDate) {
      const expiryDate = parseExpiryDate(data.expiryDate);

      if (!expiryDate) {
        return res.status(400).json({
          message:
            "Invalid expiryDate. Use format YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss",
        });
      }

      data.expiryDate = expiryDate;
    }

    // guestDate is not a DB column — validate then strip it so
    // Prisma never receives an unknown argument (caused 500s).
    if (data.guestDate) {
      const guestDate = new Date(data.guestDate);

      if (isNaN(guestDate.getTime())) {
        return res.status(400).json({
          message:
            "Invalid guestDate. Use format YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss",
        });
      }
    }
    delete data.guestDate;
    delete data.category;
    delete data.unit;
    delete data.status;

    const nextExpiryDate =
      data.expiryDate !== undefined ? data.expiryDate : existing.expiryDate;

    if (
      ["available", "reserved"].includes(existing.status) &&
      isExpired(nextExpiryDate)
    ) {
      data.status = "expired";
    } else if (
      existing.status === "expired" &&
      data.expiryDate &&
      !isExpired(data.expiryDate)
    ) {
      data.status = "available";
    }

    // --------------------------------------------------
    // UPDATE FOOD DONATION
    // --------------------------------------------------
    const donation = await prisma.foodDonation.update({
      where: {
        id: Number(req.params.id),
      },

      data,
    });

    res.json(donation);
  } catch (error) {
    next(error);
  }
};

// ======================================================
// DELETE
// ======================================================

export const deleteFoodDonation = async (req, res, next) => {
  try {
    await expireDueDonations();

    // --------------------------------------------------
    // Find donation
    // --------------------------------------------------
    const existing = await prisma.foodDonation.findUnique({
      where: {
        id: Number(req.params.id),
      },
    });

    if (!existing) {
      return res.status(404).json({
        message: "FoodDonation not found",
      });
    }

    // --------------------------------------------------
    // Donor can delete only own donation
    // --------------------------------------------------
    if (
      req.user?.role === "donor" &&
      existing.donorId !== Number(req.user.id)
    ) {
      return res.status(403).json({
        message: "Forbidden: you can only delete your own donations",
      });
    }

    if (existing.status !== "available") {
      return res.status(409).json({
        message: "Only available donations can be cancelled",
      });
    }

    await prisma.$transaction([
      prisma.foodDonation.update({
        where: {
          id: existing.id,
        },
        data: {
          status: "cancelled",
        },
      }),
      prisma.donationRequest.updateMany({
        where: {
          donationId: existing.id,
          status: { in: ["pending", "approved"] },
        },
        data: {
          status: "rejected",
        },
      }),
    ]);

    res.json({
      message: "FoodDonation cancelled successfully",
    });
  } catch (error) {
    next(error);
  }
};


