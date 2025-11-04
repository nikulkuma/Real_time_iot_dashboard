

require("dotenv").config();
const mqtt = require("mqtt");
const SensorData = require("./models/SensorData");

let client;

module.exports.start = function () {
  // Connect to MQTT broker
  client = mqtt.connect(process.env.MQTT_BROKER);

  client.on("connect", () => {
    console.log("📶 Connected to MQTT broker");
    client.subscribe(process.env.MQTT_TOPIC, (err) => {
      if (err) {
        console.error("❌ MQTT subscription error:", err);
      } else {
        console.log(`✅ Subscribed to topic: ${process.env.MQTT_TOPIC}`);
      }
    });
  });

  client.on("message", async (topic, message) => {
    try {
      const data = JSON.parse(message.toString());
      console.log("📥 Received:", data);

      // 🕒 Fix timestamp parsing (handles microseconds properly)
      if (data.timestamp) {
        // Remove extra microsecond digits if present (more than 3)
        const cleanedTimestamp = data.timestamp.replace(/(\.\d{3})\d*/, "$1");

        // Convert to valid JavaScript Date
        data.timestamp = new Date(cleanedTimestamp);

        // Fallback if still invalid
        if (isNaN(data.timestamp.getTime())) {
          console.warn("⚠️ Invalid timestamp format, using current time instead.");
          data.timestamp = new Date();
        }
      } else {
        // If timestamp not present, use current time
        data.timestamp = new Date();
      }

      // 💾 Save to MongoDB
      const record = new SensorData(data);
      await record.save();
      console.log("💾 Saved to MongoDB:", data);

      // 📡 Emit real-time update via Socket.IO
     if (global.io) {
  global.io.emit("sensorData", data);
  console.log("📡 Emitted via Socket.IO:", data);
}

    } catch (err) {
      console.error("❌ Error processing MQTT message:", err);
    }
  });

  client.on("error", (err) => {
    console.error("❌ MQTT Client Error:", err);
  });
};
