// index.js
import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import dotenv from "dotenv";
import twilio from "twilio";

dotenv.config();
const app = express();
app.use(cors());
app.use(bodyParser.json());

const users = {}; // demo in-memory store

const twilioClient = twilio(process.env.TWILIO_SID, process.env.TWILIO_TOKEN);

app.post("/send-otp", async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: "Phone required" });

  const otp = Math.floor(100000 + Math.random() * 900000);
  users[phone] = otp;

  // send OTP using Twilio
  try {
    await twilioClient.messages.create({
      body: `Your Bunty Store OTP is ${otp}`,
      from: process.env.TWILIO_NUMBER,
      to: phone,
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to send OTP" });
  }
});

app.post("/verify-otp", (req, res) => {
  const { phone, otp } = req.body;
  if (users[phone] && users[phone] == otp) {
    delete users[phone];
    res.json({ success: true, message: "Login successful" });
  } else {
    res.status(400).json({ error: "Invalid OTP" });
  }
});

app.listen(3000, () => console.log("Bunty Store backend running on port 3000"));
