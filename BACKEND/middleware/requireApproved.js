// middleware allows all authenticated users.

import prisma from "../DB/db.config.mjs"
export const requireApproved = async (req, res, next) => {
  try{
    const user=await prisma.user.findUnique({
      where:{id:req.user.id},
      select:{status:true},
    });
    if(!user){
      return res.status(401).json({
        message:"User not found"
      });
    }
    if(user.status !== "approved"){
      return res.status(403).json({
        status:user.status,
        message:user.status ==="pending"?"Your account is awaiting admin approval.":"Your account has been rejected by the admin.",
      });
    }
    next();
  }catch(error){
  next(error);
  }
};
