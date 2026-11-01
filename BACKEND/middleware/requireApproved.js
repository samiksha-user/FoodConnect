// No admin approval required — pass through so any route using this
// middleware allows all authenticated users.
export const requireApproved = async (req, res, next) => {
  return next();
};
