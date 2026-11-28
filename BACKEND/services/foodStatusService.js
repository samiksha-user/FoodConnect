import prisma from "../DB/db.config.mjs";

export const parseExpiryDate = (value) => {
  if (!value) return null;

  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(`${value}T23:59:59.999`);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const isExpired = (expiryDate) => {
  const date =
    expiryDate instanceof Date ? expiryDate : parseExpiryDate(expiryDate);

  return date ? date.getTime() < Date.now() : false;
};

export const statusAfterExpiry = (status, expiryDate) => {
  const current = status || "available";

  if (["completed", "cancelled", "expired"].includes(current)) {
    return current;
  }

  return isExpired(expiryDate) ? "expired" : current;
};

export const expireDueDonations = async () => {
  const result = await prisma.foodDonation.updateMany({
    where: {
      status: { in: ["available", "reserved"] },
      expiryDate: { lt: new Date() },
    },
    data: {
      status: "expired",
    },
  });

  return result.count;
};
