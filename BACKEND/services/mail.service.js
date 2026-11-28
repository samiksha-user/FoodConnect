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

// 4. Email the donor when a receiver requests food
export const sendNewRequestEmail = async ({
  to,
  donorName,
  receiverName,
  foodName,
  quantity,
  message,
  requestDate,
}) => {
  const time = new Date(requestDate || Date.now()).toLocaleString();

  await transporter.sendMail({
    from: process.env.MAIL_FROM,
    to: to,
    subject: "New food request for " + foodName,
    text:
      "Hello " + (donorName || "Donor") + ",\n\n" +
      (receiverName || "A receiver") +
      " has requested your food donation.\n\n" +
      "Food: " + foodName + "\n" +
      "Quantity requested: " + quantity + "\n" +
      "Message: " + (message || "No message") + "\n" +
      "Requested on: " + time + "\n\n" +
      "Please log in to FoodConnect to accept or reject this request.\n\n" +
      "Thank you!",
  });
};

// 5. Email the receiver when donor accepts/rejects/completes
export const sendRequestStatusEmail = async ({
  to,
  receiverName,
  donorName,
  foodName,
  quantity,
  status,
}) => {
  const readable =
    status === "approved"
      ? "accepted"
      : status === "rejected"
      ? "rejected"
      : "marked as completed";

  await transporter.sendMail({
    from: process.env.MAIL_FROM,
    to: to,
    subject: "Your food request was " + readable,
    text:
      "Hello " + (receiverName || "Receiver") + ",\n\n" +
      "Your request for the following food has been " + readable + ".\n\n" +
      "Food: " + foodName + "\n" +
      "Quantity: " + quantity + "\n" +
      "Donor: " + (donorName || "Donor") + "\n" +
      "Status: " + readable + "\n\n" +
      "Log in to FoodConnect to view your dashboard.\n\n" +
      "Thank you!",
  });
};

// 6. Email all receivers when a donor posts new food
export const sendNewPostEmail = async ({
  to,
  receiverName,
  donorName,
  foodName,
  quantity,
  location,
  expiryDate,
  pickupTime,
  postUrl,
}) => {
  const expiry = expiryDate ? new Date(expiryDate).toLocaleDateString() : "Not specified";
  const pickup = pickupTime ? new Date(pickupTime).toLocaleString() : "Not specified";

  await transporter.sendMail({
    from: process.env.MAIL_FROM,
    to: to,
    subject: "New food post available: " + foodName,
    text:
      "Hello " + (receiverName || "Receiver") + ",\n\n" +
      "A new food post is now available on FoodConnect. If you want, you can apply.\n\n" +
      "Food: " + foodName + "\n" +
      "Quantity: " + (quantity ?? "Not specified") + "\n" +
      "Donor: " + (donorName || "A donor") + "\n" +
      "Location: " + (location || "Not specified") + "\n" +
      "Pickup time: " + pickup + "\n" +
      "Expiry date: " + expiry + "\n\n" +
      "View the post and apply: " + postUrl + "\n\n" +
      "Thank you!",
  });
};

// 7. Email all admins when a new donor/receiver registers
export const sendAdminNewRegistrationEmail = async ({
  to,
  adminName,
  userName,
  userEmail,
  userRole,
  phone,
  registeredAt,
}) => {
  const time = new Date(registeredAt || Date.now()).toLocaleString();

  await transporter.sendMail({
    from: process.env.MAIL_FROM,
    to: to,
    subject: "New " + userRole + " registration awaiting approval",
    text:
      "Hello " + (adminName || "Admin") + ",\n\n" +
      "A new " + userRole + " has registered on FoodConnect and is waiting for approval.\n\n" +
      "Name: " + userName + "\n" +
      "Email: " + userEmail + "\n" +
      "Phone: " + (phone || "Not provided") + "\n" +
      "Registered on: " + time + "\n\n" +
      "Log in to the FoodConnect admin dashboard to approve or reject this account.\n\n" +
      "Thank you!",
  });
};