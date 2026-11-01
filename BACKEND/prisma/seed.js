import prisma from "../DB/db.config.mjs";
import bcrypt from "bcryptjs";

const seedAdmin = async () => {
  const name = "System Admin";
  const email = "admin@foodconnect.com";
  const password = "Admin@12345";

  const hashedPassword = await bcrypt.hash(password, 10);

  await prisma.user.upsert({
    where: { email },
    update: {
      name,
      password: hashedPassword,
      role: "admin",
      status: "approved",
      admin: {
        upsert: {
          create: {
            name,
            email,
            password: hashedPassword,
          },
          update: {
            name,
            email,
            password: hashedPassword,
          },
        },
      },
    },

    create: {
      name,
      email,
      password: hashedPassword,
      role: "admin",
      status: "approved",

      admin: {
        create: {
          name,
          email,
          password: hashedPassword,
        },
      },
    },
  });

  console.log("Admin seeded successfully!");
};

seedAdmin()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });