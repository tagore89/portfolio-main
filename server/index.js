import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(cors({ origin: process.env.ALLOWED_ORIGIN || "*" }));
app.use(express.json());

await mongoose.connect(process.env.MONGODB_URI);
console.log("MongoDB connected");

const Request = mongoose.model("Request", new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true },
  subject: { type: String, trim: true },
  message: { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now }
}));

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: process.env.MAIL_USER, pass: (process.env.MAIL_APP_PASSWORD || "").replace(/\s+/g, "") },
  connectionTimeout: 15000,
  greetingTimeout: 15000,
  socketTimeout: 20000
});

app.get("/", (_req, res) => res.json({ ok: true, service: "portfolio-backend" }));

app.post("/api/requests", async (req, res) => {
  try {
    const { name, email, subject, message } = req.body || {};
    if (!name || !email || !message)
      return res.status(400).json({ error: "name, email and message are required" });

    const saved = await Request.create({ name, email, subject, message });

    // Respond once saved; email in background so SMTP delays never hang the form.
    res.status(201).json({ ok: true, id: saved._id });

    const mail = {
      to: process.env.NOTIFY_EMAIL || process.env.MAIL_USER,
      replyTo: email,
      subject: `New portfolio request from ${name}${subject ? ": " + subject : ""}`,
      text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject || "-"}\n\n${message}\n\nSaved in MongoDB at ${saved.createdAt.toISOString()} (id: ${saved._id})`
    };
    // Render free tier blocks SMTP, so prefer Resend's HTTPS API when configured.
    const send = process.env.RESEND_API_KEY
      ? fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({ from: "Portfolio <onboarding@resend.dev>", to: [mail.to], reply_to: mail.replyTo, subject: mail.subject, text: mail.text })
        }).then(async r => { if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`); })
      : transporter.sendMail({ from: process.env.MAIL_USER, ...mail });
    Promise.resolve(send).then(() => console.log("Notification email sent"))
      .catch(err => console.error("Notification email failed:", err.message));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save request" });
  }
});

// Owner-only: list requests. Header: x-admin-key: <ADMIN_KEY>
app.get("/api/requests", async (req, res) => {
  if (req.headers["x-admin-key"] !== process.env.ADMIN_KEY)
    return res.status(401).json({ error: "Unauthorized" });
  const requests = await Request.find().sort({ createdAt: -1 }).lean();
  res.json(requests);
});

app.listen(process.env.PORT || 5000, () =>
  console.log("Listening on", process.env.PORT || 5000));
