// Central error handler — must be registered LAST in app.js: app.use(errorHandler)
export const errorHandler = (err, req, res, next) => {
  console.error(err);

  // Prisma: unique constraint (e.g. duplicate email)
  if (err.code === "P2002") {
    return res.status(409).json({
      message: `Duplicate value for ${err.meta?.target}`,
    });
  }

  // Prisma: foreign key constraint (e.g. FoodDonation_donorId_fkey)
  if (err.code === "P2003") {
    return res.status(400).json({
      message: `Invalid reference: related record does not exist (${err.meta?.constraint || err.meta?.field_name || "foreign key"}). Make sure donorId/itemId refer to existing Donor/FoodItem rows.`,
    });
  }

  // Prisma: record not found
  if (err.code === "P2025") {
    return res.status(404).json({ message: "Record not found" });
  }

  // Multer file errors
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ message: "File too large (max 2MB)" });
  }

  // Prisma: missing required value / unknown argument (e.g. guestDate)
  if (err.code === "P2012" || err.code === "P2009") {
    return res.status(400).json({
      message: `Invalid data: ${err.message?.split("\n")[0] || "check request fields"}`,
    });
  }

  res.status(err.status || 500).json({
    message: err.message || "Internal server error",
  });
};

// 404 for unknown /api routes
export const notFound = (req, res, next) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};
