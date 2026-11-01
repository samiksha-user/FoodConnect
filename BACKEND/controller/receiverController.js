import prisma from "../DB/db.config.mjs";

// CREATE - id must be an existing User id with role=receiver
export const createReceiver = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (!data.id || Number.isNaN(Number(data.id))) {
      return res.status(400).json({
        message:
          "id is required (must be an existing User id with role=receiver)",
      });
    }
    data.id = Number(data.id);
    const user = await prisma.user.findUnique({ where: { id: data.id } });
    if (!user) {
      return res.status(400).json({ message: `User not found for id=${data.id}` });
    }
    const receiver = await prisma.receiver.create({ data });
    res.status(201).json(receiver);
  } catch (error) {
    next(error);
  }
};

// READ ALL
export const getReceivers = async (req, res, next) => {
  try {
    const receivers = await prisma.receiver.findMany();
    res.json(receivers);
  } catch (error) {
    next(error);
  }
};

// READ ONE
export const getReceiver = async (req, res, next) => {
  try {
    const receiver = await prisma.receiver.findUnique({
      where: { id: Number(req.params.id) },
    });
    if (!receiver) {
      return res.status(404).json({ message: "Receiver not found" });
    }
    res.json(receiver);
  } catch (error) {
    next(error);
  }
};

// UPDATE - self or admin
export const updateReceiver = async (req, res, next) => {
  try {
    if (
      req.user?.role !== "admin" &&
      Number(req.params.id) !== Number(req.user?.id)
    ) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const data = { ...req.body };
    delete data.id; // never change PK
    const receiver = await prisma.receiver.update({
      where: { id: Number(req.params.id) },
      data,
    });
    res.json(receiver);
  } catch (error) {
    next(error);
  }
};

// DELETE
export const deleteReceiver = async (req, res, next) => {
  try {
    await prisma.receiver.delete({
      where: { id: Number(req.params.id) },
    });
    res.json({ message: "Receiver deleted successfully" });
  } catch (error) {
    next(error);
  }
};
