const mongoose = require("mongoose");

const sensorSchema = new mongoose.Schema({
  device_id: String,
  temperature: Number,
  humidity: Number,
  timestamp: Date,
});

module.exports = mongoose.model("SensorData", sensorSchema);
