// Role-based access control. Must run AFTER `protect`.
// Usage: router.post("/", protect, authorize("donor"), createFoodDonation)
//        router.get("/", protect, authorize("admin"), getUsers)
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Forbidden: requires ${allowedRoles.join(" or ")} role`,
      });
    }
    next();
  };
};
