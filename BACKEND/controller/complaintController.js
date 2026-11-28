import prisma from "../DB/db.config.mjs";

// CREATE - userId comes from logged-in user (never trust client).
// Body: { description, adminId? }
export const createComplaint = async (req, res, next) => {
  try {
    const userId = Number(req.user?.id);
    if (!userId || Number.isNaN(userId)) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const description = String(req.body.description || "").trim();
    if (!description) {
      return res.status(400).json({ message: "description is required" });
    }

    const complaint = await prisma.complaint.create({
      data: { userId, description, status: "open" },
    });
    res.status(201).json(complaint);
  } catch (error) {
    next(error);
  }
};

// READ ALL (admin)
export const getComplaints = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.status) where.status = req.query.status;
    if (req.query.userId) where.userId = Number(req.query.userId);
    const complaints = await prisma.complaint.findMany({
      where,
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.json(complaints);
  } catch (error) {
    next(error);
  }
};

// READ MY - logged-in user's own complaints
export const getMyComplaints = async (req, res, next) => {
  try {
    const complaints = await prisma.complaint.findMany({
      where: { userId: Number(req.user.id) },
      orderBy: { createdAt: "desc" },
    });
    res.json(complaints);
  } catch (error) {
    next(error);
  }
};

// READ ONE - owner or admin
export const getComplaint = async (req, res, next) => {
  try {
    const complaint = await prisma.complaint.findUnique({
      where: { id: Number(req.params.id) },
    });
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }
    if (
      req.user?.role !== "admin" &&
      complaint.userId !== Number(req.user?.id)
    ) {
      return res.status(403).json({ message: "Forbidden" });
    }
    res.json(complaint);
  } catch (error) {
    next(error);
  }
};

// UPDATE (admin only - status/assign)
export const updateComplaint = async (req, res, next) => {
  try {
    const data = {};

    if (Object.prototype.hasOwnProperty.call(req.body, "description")) {
      const description = String(req.body.description || "").trim();
      if (!description) {
        return res.status(400).json({ message: "description is required" });
      }
      data.description = description;
    }

    if (Object.prototype.hasOwnProperty.call(req.body, "reply")) {
      const reply = String(req.body.reply || "").trim();
      data.reply = reply || null;
      data.repliedAt = reply ? new Date() : null;
      data.adminId = Number(req.user?.id) || null;
      if (reply && !req.body.status) data.status = "replied";
    }

    if (typeof req.body.status === "string" && req.body.status.trim()) {
      data.status = req.body.status.trim();
    }

    const complaint = await prisma.complaint.update({
      where: { id: Number(req.params.id) },
      data,
    });
    res.json(complaint);
  } catch (error) {
    next(error);
  }
};

// DELETE (admin only)
export const deleteComplaint = async (req, res, next) => {
  try {
    await prisma.complaint.delete({
      where: { id: Number(req.params.id) },
    });
    res.json({ message: "Complaint deleted successfully" });
  } catch (error) {
    next(error);
  }
};
