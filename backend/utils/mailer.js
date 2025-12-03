//import { createTransport } from "nodemailer";
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function sendPasswordResetEmail(to, link) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to,
    subject: "Password Reset Request",
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.5;">
        <h2>Reset your password</h2>
        <p>Click the link below to reset your password. It's valid for 15 minutes.</p>
        <p><a href="${link}" style="color: #1a73e8;">${link}</a></p>
        <hr/>
        <p>If you didn't request this, just ignore the message.</p>
      </div>
    `,
  };
//replacin await transporter.sendMail(mailOptions) with console.log("Simulated reset email:", link)check env. comments
  //await transporter.sendMail(mailOptions);
  console.log("Simulated reset email:", link)
}

module.exports = { sendPasswordResetEmail };
