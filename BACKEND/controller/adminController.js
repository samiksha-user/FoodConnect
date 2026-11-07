import prisma from "../DB/db.config.mjs";
import { sendApprovalEmail, sendRejectionEmail } from "../services/mail.service.js";

// CREATE - id must be an existing User id with role=admin
export const createAdmin = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (!data.id || Number.isNaN(Number(data.id))) {
      return res.status(400).json({
        message: "id is required (must be an existing User id with role=admin)",
      });
    }
    data.id = Number(data.id);
    const user = await prisma.user.findUnique({ where: { id: data.id } });
    if (!user) {
      return res.status(400).json({ message: `User not found for id=${data.id}` });
    }
    if (!data.name) data.name = user.name;
    if (!data.email) data.email = user.email;
    if (!data.password) data.password = user.password;
    const admin = await prisma.admin.create({ data });
    res.status(201).json(admin);
  } catch (error) {
    next(error);
  }
};

// READ ALL
export const getAdmins = async (req, res, next) => {
  try {
    const admins = await prisma.admin.findMany();
    res.json(admins);
  } catch (error) {
    next(error);
  }
};

// READ ONE
export const getAdmin = async (req, res, next) => {
  try {
    const admin = await prisma.admin.findUnique({
      where: { id: Number(req.params.id) },
    });
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }
    res.json(admin);
  } catch (error) {
    next(error);
  }
};

// UPDATE
export const updateAdmin = async (req, res, next) => {
  try {
    const data = { ...req.body };
    delete data.id; // never change PK
    const admin = await prisma.admin.update({
      where: { id: Number(req.params.id) },
      data,
    });
    res.json(admin);
  } catch (error) {
    next(error);
  }
};

// DELETE
export const deleteAdmin = async (req, res, next) => {
  try {
    await prisma.admin.delete({
      where: { id: Number(req.params.id) },
    });
    res.json({ message: "Admin deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// ======================================================
// ACCOUNT VERIFICATION — admin approves donor/receiver ONCE
// at registration. After approval, no admin involvement.
// ======================================================

// LIST pending donor/receiver accounts (defaults to pending)
export const getPendingUsers = async (req, res, next) => {
  try {
    const status = req.query.status || "pending";
    if (!["pending", "approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status filter" });
    }
    const where = { status };
    // Optional ?role=donor / ?role=receiver filter
    if (req.query.role && ["donor", "receiver"].includes(req.query.role)) {
      where.role = req.query.role;
    } else {
      where.role = { in: ["donor", "receiver"] };
    }
    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        status: true,
        approvedAt: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// APPROVE — user can now act freely without admin
export const approveUser = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.role === "admin") {
      return res.status(400).json({ message: "Admin accounts need no approval" });
    }
       const approvedAt = new Date();

    const updated = await prisma.user.update({
      where: { id },
      data: { status: "approved",approvedAt },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        status: true,
        approvedAt:true,
        createdAt: true,
      },
    });
    try{
      await sendApprovalEmail({
        to:updated.email,
        name:updated.name,
        role:updated.role,
        approvedAt,
      });
    }catch(mailError){
        console.log("Approval email failed",mailError.message);
      }
    res.json({ message: "User approved successfully. Notification email sent.", user: updated });
  } catch (error) {
    next(error);
  }
};

// REJECT — blocked from logging in / acting
export const rejectUser = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.role === "admin") {
      return res.status(400).json({ message: "Cannot reject an admin account" });
    }
    const updated = await prisma.user.update({
      where: { id },
      data: { status: "rejected",approvedAt:null },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        status: true,
        approvedAt:true,
        createdAt: true,
      },
    });

       try {
      await sendRejectionEmail({ 
        to: updated.email, 
        name: updated.name });
    } catch (mailError) {
      console.error("Rejection email failed:", mailError.message);
    }

    res.json({ message: "User rejected", user: updated });
  } catch (error) {
    next(error);
  }
};
