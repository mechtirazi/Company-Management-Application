require("dotenv").config();
const nodemailer = require("nodemailer");

async function main() {
  try {
    // Create transporter with Gmail + App Password
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER, // your Gmail
        pass: process.env.EMAIL_PASS, // your App Password
      },
    });

    // Send test email
    const info = await transporter.sendMail({
      from: `"company_mangment" <${process.env.EMAIL_USER}>`,
      to: "mechtirazi@gmail.com", // 🔹 change to your test email
      subject: "✅ Test Email from Nodemailer",
      text: "Hello! This is a test email sent from Node.js using Nodemailer.",
      html: "<h2>Hello!</h2><p>This is a <b>test email</b> sent from <i>Nodemailer</i>.</p>",
    });

    console.log("Message sent: %s", info.messageId);
  } catch (err) {
    console.error("Error sending email:", err);
  }
}

main();
