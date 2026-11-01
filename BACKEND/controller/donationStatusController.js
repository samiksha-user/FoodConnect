import prisma from "../DB/db.config.mjs";

// CREATE - needs requestId (DonationRequest.id)
export const createDonationStatus = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (!data.requestId || Number.isNaN(Number(data.requestId))) {
      return res.status(400).json({ message: "requestId is required" });
    }
    data.requestId = Number(data.requestId);
    const parent = await prisma.donationRequest.findUnique({
      where: { id: data.requestId },
    });
    if (!parent) {
      return res.status(400).json({
        message: `DonationRequest not found for requestId=${data.requestId}`,
      });
    }
    if (!data.statusName || !data.statusName.toString().trim()) {
      return res.status(400).json({ message: "statusName is required" });
    }
    const status = await prisma.donationStatus.create({ data });
    res.status(201).json(status);
  } catch (error) {
    next(error);
  }
};

// READ ALL - supports ?requestId=1
export const getDonationStatuses = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.requestId) where.requestId = Number(req.query.requestId);
    const statuses = await prisma.donationStatus.findMany({
      where,
      orderBy: { id: "desc" },
    });
    res.json(statuses);
  } catch (error) {
    next(error);
  }
};

// READ ONE
export const getDonationStatus = async (req, res, next) => {
  try {
    const status = await prisma.donationStatus.findUnique({
      where: { id: Number(req.params.id) },
    });
    if (!status) {
      return res.status(404).json({ message: "DonationStatus not found" });
    }
    res.json(status);
  } catch (error) {
    next(error);
  }
};

// UPDATE
export const updateDonationStatus = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (data.requestId) data.requestId = Number(data.requestId);
    const status = await prisma.donationStatus.update({
      where: { id: Number(req.params.id) },
      data,
    });
    res.json(status);
  } catch (error) {
    next(error);
  }
};

// DELETE
export const deleteDonationStatus = async (req, res, next) => {
  try {
    await prisma.donationStatus.delete({
      where: { id: Number(req.params.id) },
    });
    res.json({ message: "DonationStatus deleted successfully" });
  } catch (error) {
    next(error);
  }
};
