import prisma from "../DB/db.config.mjs";
import { sendNewRequestEmail,sendRequestStatusEmail } from "../services/mail.service.js";
import { expireDueDonations } from "../services/foodStatusService.js";

// CREATE - receiverId comes from logged-in user (never trust client).
// Body: { donationId, quantity, message?, status? }
export const createDonationRequest = async (req, res, next) => {
  try {
    const data = { ...req.body };

    // 1. Resolve receiverId from auth
    let receiverId;
    if (req.user?.role === "receiver") {
      receiverId = Number(req.user.id);
    } else if (req.user?.role === "admin" && data.receiverId) {
      receiverId = Number(data.receiverId);
    } else if (data.receiverId) {
      receiverId = Number(data.receiverId);
    }
    if (!receiverId || Number.isNaN(receiverId)) {
      return res.status(400).json({
        message: "receiverId is required (derived from logged-in receiver)",
      });
    }
    data.receiverId = receiverId;


    

    // 2. Ensure Receiver profile exists (self-heal old accounts)
    let receiver = await prisma.receiver.findUnique({
      where: { id: receiverId },
    });
    if (!receiver) {
      const owner = await prisma.user.findUnique({
        where: { id: receiverId },
      });
      if (!owner) {
        return res.status(400).json({
          message: `Receiver profile not found for receiverId=${receiverId}. No such user exists.`,
        });
      }
      receiver = await prisma.receiver.create({ data: { id: receiverId } });
    }

    // 3. Validate donationId
    if (!data.donationId || Number.isNaN(Number(data.donationId))) {
      return res.status(400).json({ message: "donationId is required" });
    }
    data.donationId = Number(data.donationId);
    await expireDueDonations();
    const donation = await prisma.foodDonation.findUnique({
      where: { id: data.donationId },
    });
    if (!donation) {
      return res.status(400).json({
        message: `FoodDonation not found for donationId=${data.donationId}`,
      });
    }

    if (String(donation.status).toLowerCase() === "expired") {
      return res.status(409).json({
        message: "This donation has expired and cannot be requested",
      });
    }

    // 4. Cast + defaults
    if (data.quantity !== undefined) data.quantity = Number(data.quantity);
    if (!data.quantity || Number.isNaN(data.quantity) || data.quantity < 1) {
      return res.status(400).json({
        message: "quantity is required and must be a positive number",
      });
    }
    if (!data.status) data.status = "pending";

    const request = await prisma.donationRequest.create({ data });
    try{

      const donationForMail = await prisma.foodDonation.findUnique({
      where:{id:data.donationId},
      include:{donor:{include:{user:true}}},
      });

      const receiverUser = await prisma.user.findUnique({
        where:{id:receiverId},
        select:{name:true, email:true},
      });

      const donorEmail = donationForMail?.donor?.user?.email;

      if(donorEmail){
        await sendNewRequestEmail({
          to:donorEmail,
          donorName:donationForMail.donor.user.name,
          receiverName:receiverUser?.name|| receiver?.organizationName||"A receiver",
          foodName:donationForMail.foodName,
          quantity:request.quantity,
          message:request.requestDate,
        })
      }
    }catch(mailError){
      console.error("New request email failed:",mailError.message);
    }
    res.status(201).json(request);
  } catch (error) {
    next(error);
  }
};

// READ ALL - supports ?status=pending&donationId=1&receiverId=2 + includes
export const getDonationRequests = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.status) where.status = req.query.status;
    if (req.query.donationId) where.donationId = Number(req.query.donationId);
    if (req.query.receiverId) where.receiverId = Number(req.query.receiverId);

    const requests = await prisma.donationRequest.findMany({
      where,
      include: {
        donation: true,
        receiver: { include: { user: true } },
        statuses: true,
      },
      orderBy: { requestDate: "desc" },
    });
    res.json(requests);
  } catch (error) {
    next(error);
  }
};

// READ MY - logged-in receiver's own requests
export const getMyDonationRequests = async (req, res, next) => {
  try {
    const requests = await prisma.donationRequest.findMany({
      where: { receiverId: Number(req.user.id) },
      include: {
       donation:true,
       statuses:true,
        },
      orderBy: { requestDate: "desc" },
    });
    res.status(200).json(requests);
  } catch (error) {
    console.error("Error fetching my requests:",error);
    next(error);
  }
};

// READ ONE
export const getDonationRequest = async (req, res, next) => {
  try {
    const request = await prisma.donationRequest.findUnique({
      where: { id: Number(req.params.id) },
      include: { donation: true, receiver: true, statuses: true },
    });
    if (!request) {
      return res.status(404).json({ message: "DonationRequest not found" });
    }
    res.json(request);
  } catch (error) {
    next(error);
  }
};

const canManageRequest = async (req, request) => {
  if (req.user?.role === "admin") return true;
  // Receiver owns the request
  if (Number(request.receiverId) === Number(req.user?.id)) return true;
  // Donor owns the parent donation -> may accept/reject (status updates)
  const donation = await prisma.foodDonation.findUnique({
    where: { id: request.donationId },
  });
  if (
    req.user?.role === "donor" &&
    donation &&
    donation.donorId === Number(req.user.id)
  )
    return true;
  return false;
};

// UPDATE - owner (receiver) / parent donor / admin only. No reassignment.
export const updateDonationRequest = async (req, res, next) => {
  try {
    const existing = await prisma.donationRequest.findUnique({
      where: { id: Number(req.params.id) },
    });
    if (!existing) {
      return res.status(404).json({ message: "DonationRequest not found" });
    }
    if (!(await canManageRequest(req, existing))) {
      return res.status(403).json({ message: "Forbidden: not your request" });
    }

    await expireDueDonations();

    const donation = await prisma.foodDonation.findUnique({
      where: {
        id: existing.donationId,
      },
    });

    if (
      ["approved", "completed"].includes(
        String(req.body?.status || "").toLowerCase()
      ) &&
      donation?.status === "expired"
    ) {
      return res.status(409).json({
        message: "This donation has expired and cannot be processed",
      });
    }

    const data = { ...req.body };
    // Never allow changing ownership / parent via update (admin excepted for status only)
    if (req.user?.role !== "admin") {
      delete data.receiverId;
      delete data.donationId;
    } else {
      if (data.receiverId) data.receiverId = Number(data.receiverId);
      if (data.donationId) data.donationId = Number(data.donationId);
    }
    if (data.quantity !== undefined) data.quantity = Number(data.quantity);

    const request = await prisma.donationRequest.update({
      where: { id: Number(req.params.id) },
      data,
    });

     // Notify the receiver when the status changes
    const oldStatus = (existing.status || "").toLowerCase();
    const newStatus = (data.status || "").toLowerCase();
    const notifyStatuses = ["approved", "rejected", "completed"];


    if (newStatus && newStatus !== oldStatus && notifyStatuses.includes(newStatus)) {
      try {
        const fullRequest = await prisma.donationRequest.findUnique({
          where: { id: request.id },
          include: {
            donation: { include: { donor: { include: { user: true } } } },
            receiver: { include: { user: true } },
          },
        });

   const receiverEmail = fullRequest?.receiver?.user?.email;

        if (receiverEmail) {
          await sendRequestStatusEmail({
            to: receiverEmail,
            receiverName: fullRequest.receiver.user.name,
            donorName: fullRequest.donation?.donor?.user?.name,
            foodName: fullRequest.donation?.foodName,
            quantity: fullRequest.quantity,
            status: newStatus,
          });
        }
      } catch (mailError) {
        console.error("Request status email failed:", mailError.message);
      }
    }


    res.json(request);
  } catch (error) {
    next(error);
  }
};

// DELETE - owner (receiver) / admin only
export const deleteDonationRequest = async (req, res, next) => {
  try {
    const existing = await prisma.donationRequest.findUnique({
      where: { id: Number(req.params.id) },
    });
    if (!existing) {
      return res.status(404).json({ message: "DonationRequest not found" });
    }
    if (!(await canManageRequest(req, existing))) {
      return res.status(403).json({ message: "Forbidden: not your request" });
    }
    await prisma.donationRequest.delete({
      where: { id: Number(req.params.id) },
    });
    res.json({ message: "DonationRequest deleted successfully" });
  } catch (error) {
    next(error);
  }
};
