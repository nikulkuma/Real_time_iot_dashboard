const express = require("express");
const router = express.Router();
const SensorData = require("../models/SensorData");
const { spawn } = require("child_process");

// Get all data
router.get("/data", async (req, res) => {
  const data = await SensorData.find().sort({ timestamp: -1 }).limit(100);
  res.json(data);
});

// Latest reading
router.get("/latest", async (req, res) => {
  const latest = await SensorData.findOne().sort({ timestamp: -1 });
  res.json(latest);
});

// Alerts (temperature > 32°C)
router.get("/alerts", async (req, res) => {
  const alerts = await SensorData.find({ temperature: { $gt: 32 } });
  res.json(alerts);
});

// AI predictions
router.get("/predict", (req, res) => {
  const py = spawn("python", ["./ai/predict.py"]);
  let output = "";
  py.stdout.on("data", (chunk) => (output += chunk));
  py.on("close", () => res.json(JSON.parse(output)));
});

module.exports = router;
