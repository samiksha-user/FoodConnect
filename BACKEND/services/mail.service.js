import nodemailer from "nodemailer";

// 1. Create the mail sender using values from .env
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false, // false for port 587
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// 2. Send email when admin approves a user
export const sendApprovalEmail = async ({ to, name, role, approvedAt }) => {
  const time = new Date(approvedAt).toLocaleString();

  await transporter.sendMail({
    from: process.env.MAIL_FROM,
    to: to,
    subject: "Your account has been approved",
    text:
      "Hello " + name + ",\n\n" +
      "Your " + role + " account has been approved by the admin.\n" +
      "Approved on: " + time + "\n\n" +
      "You can now login to FoodConnect.\n\n" +
      "Thank you!",
  });
};

// 3. Send email when admin rejects a user
export const sendRejectionEmail = async ({ to, name }) => {
  await transporter.sendMail({
    from: process.env.MAIL_FROM,
    to: to,
    subject: "Your registration was rejected",
    text:
      "Hello " + name + ",\n\n" +
      "Sorry, your registration request was rejected by the admin.\n" +
      "If this is a mistake, please contact support.\n\n" +
      "Thank you!",
  });
};