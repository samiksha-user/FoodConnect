import prisma from "../DB/db.config.mjs";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sendApprovalEmail, sendRejectionEmail,sendAdminNewRegistrationEmail  } from "../services/mail.service.js";

const signToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, role: user.role, status: user.status },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );

const safeUser = (user) => {
  if (!user) return user;
  const { password, ...rest } = user;
  return rest;
};

// CREATE (register) — no admin approval needed, all users auto-approved.
export const createUser = async (req, res, next) => {
  try {
    const { name, email, password, phone, address, role,organizationName, type,location,businessName } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: "name, email, password, role are required",
      });
    }

    if (!["donor", "receiver", "admin"].includes(role)) {
      return res.status(400).json({
        message: "role must be donor, receiver or admin",
      });
    }

    // Password validation
    const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;

    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        message:
          "Password must be at least 8 characters and contain uppercase, lowercase, number, and special character.",
      });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const hashed = await bcrypt.hash(password, 10);

    // Donor/receiver need admin approval; admin accounts are auto-approved.
    const status = role === "admin" ? "approved" : "pending";
    const approvedAt = role === "admin" ? new Date() : null;

    const user = await prisma.user.create({
      data: { name, email, password: hashed, phone, address, role, status, approvedAt },
    });


    // Create the matching profile row (Donor.id / Receiver.id share the
    // User.id primary key). Without this, later writes like
    // foodDonation.create({ donorId: user.id }) fail with
    // `Foreign key constraint violated on FoodDonation_donorId_fkey`.
    try {
      if (role === "donor") {
        await prisma.donor.create({
           data: 
           { id: user.id ,
            businessName:businessName,
            type:type,
            location:address
           } });

      } else if (role === "receiver") {
        await prisma.receiver.create({ data:
           { id: user.id,
            organizationName:organizationName,
            type:type,
            location:address
            } });

      } else if (role === "admin") {
        await prisma.admin.create({
          data: { id: user.id, name, email, password: hashed },
        });
      }
    } catch (profileError) {
      // Roll back the user so a half-registered account isn't left behind.
      await prisma.user.delete({ where: { id: user.id } }).catch(() => { });
      throw profileError;
    }

        // Notify every admin by email about new donor/receiver registrations.
    // Mail failures must never block registration.
    if (role === "donor" || role === "receiver") {
      try {
        const admins = await prisma.user.findMany({
          where: { role: "admin" },
          select: { name: true, email: true },
        });

        for (const admin of admins) {
          if (!admin.email) continue;

          await sendAdminNewRegistrationEmail({
            to: admin.email,
            adminName: admin.name,
            userName: user.name,
            userEmail: user.email,
            userRole: user.role,
            phone: user.phone,
            registeredAt: user.createdAt,
          });
        }
      } catch (mailError) {
        console.error("Admin registration email failed:", mailError.message);
      }
    }
    const userWithRelations = await prisma.user.findUnique({
      where: { id: user.id },
      include: {
        donor: true,
        receiver: true,
        admin: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });
     
    // No token for pending users — they can only login after admin approval.
    res.status(201).json({
      message:
        role === "admin"
          ? "Account created successfully."
          : "Registration request sent for approval. After approval you can login.",
      user: safeUser(userWithRelations),
    });
  } catch (error) {
    next(error);
  }
};

// LOGIN — no admin approval needed, just verify credentials
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "email and password required" });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        donor: true,
        receiver: true,
        admin: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    if(user.status === "pending"){
      return res.status(403).json({
        status:user.status,
        message:"Your registration request is sent for approval. After approval you can login",
      });
    }
    if(user.status === "rejected"){
      return res.status(403).json({
        status:user.status,
        message:"Your registration request was rejected by the admin."
      });
    }

    res.json({ user: safeUser(user), token: signToken(user) });
  } catch (error) {
    next(error);
  }
};

// READ ALL
export const getUsers = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.status) where.status = req.query.status;
    if (req.query.role) where.role = req.query.role;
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

// READ ONE
export const getUser = async (req, res, next) => {
  try {
    // Users can only view themselves unless admin
    if (req.user.role !== "admin" && req.user.id !== Number(req.params.id)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const user = await prisma.user.findUnique({
      where: {
        id: Number(req.params.id),
      },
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
       

        donor: true,
        receiver: true,
        admin: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
};

// UPDATE
export const updateUser = async (req, res, next) => {
  try {
    const userId=Number(req.params.id);
    const data = { ...req.body };

    const existingUser=await prisma.user.findUnique({
      where:{id:userId}
    })
    if(!existingUser){
      return res.status(404).json({
        message:"User not found"
      });
    }


    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    // Never allow role/status escalation via self-update unless admin
    if (req.user.role !== "admin") {
      delete data.role;
      delete data.status;
    }

    // Keep approvedAt in sync whenever an admin changes the status
    if (
      req.user.role === "admin" &&
      data.status &&
      data.status !== existingUser.status
    ) {
      data.approvedAt = data.status === "approved" ? new Date() : null;
    }

//update user
    const user = await prisma.user.update({
      where: {
        id: userId
      },

      data,
    });

    //send email when status changes
    try {
      if (
        existingUser.status !== "approved" &&
        user.status == "approved"
      ) {
        await sendApprovalEmail({
          to: user.email,
          name: user.name,
          role: user.role,
          approvedAt: user.approvedAt || new Date(),
        });
      }

      //send rejection email
      if (
        existingUser.status !== "rejected" &&
        user.status === "rejected"
      ) {
        await sendRejectionEmail({
          to: user.email,
          name: user.name
        });
      }
    } catch (mailError) {
      console.error("Status email failed:", mailError.message);
    }

    res.json(
      {
        message:"User updated successfully",
        user:safeUser(user)});
  } catch (error) {
    next(error);
  }
};

// DELETE
export const deleteUser = async (req, res, next) => {
  try {
    await prisma.user.delete({
      where: {
        id: Number(req.params.id),
      },
    });

    res.json({
      message: "User deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
