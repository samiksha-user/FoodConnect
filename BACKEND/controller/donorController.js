import prisma from "../DB/db.config.mjs";

// CREATE - id must be an existing User id with role=donor
export const createDonor = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (!data.id || Number.isNaN(Number(data.id))) {
      return res.status(400).json({
        message: "id is required (must be an existing User id with role=donor)",
      });
    }
    data.id = Number(data.id);
    const user = await prisma.user.findUnique({ where: { id: data.id } });
    if (!user) {
      return res.status(400).json({ message: `User not found for id=${data.id}` });
    }
    const donor = await prisma.donor.create({ data });
    res.status(201).json(donor);
  } catch (error) {
    next(error);
  }
};

// READ ALL
export const getDonors = async (req, res, next) => {
  try {
    const donors = await prisma.donor.findMany();
    res.json(donors);
  } catch (error) {
    next(error);
  }
};

// READ ONE
export const getDonor = async (req, res, next) => {
  try {
    const donor = await prisma.donor.findUnique({
      where: { id: Number(req.params.id) },
    });
    if (!donor) {
      return res.status(404).json({ message: "Donor not found" });
    }
    res.json(donor);
  } catch (error) {
    next(error);
  }
};

// UPDATE - self or admin
export const updateDonor = async (req, res, next) => {
  try {
    if (
      req.user?.role !== "admin" &&
      Number(req.params.id) !== Number(req.user?.id)
    ) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const data = { ...req.body };
    delete data.id; // never change PK
    const donor = await prisma.donor.update({
      where: { id: Number(req.params.id) },
      data,
    });
    res.json(donor);
  } catch (error) {
    next(error);
  }
};

// DELETE
export const deleteDonor = async (req, res, next) => {
  try {
    await prisma.donor.delete({
      where: { id: Number(req.params.id) },
    });
    res.json({ message: "Donor deleted successfully" });
  } catch (error) {
    next(error);
  }
};
