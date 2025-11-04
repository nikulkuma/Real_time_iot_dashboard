// Import MQTT library
const mqtt = require("mqtt");

// Public broker — no authentication needed
const broker = "mqtt://test.mosquitto.org";
const topic = "iot/sensors";

// Connect to broker
const client = mqtt.connect(broker);

// When connected successfully
client.on("connect", () => {
  console.log("✅ IoT Device Connected to MQTT Broker");

  // Publish simulated data every 5 seconds
  setInterval(() => {
    const sensorData = {
      device_id: "sensor_01",
      temperature: (25 + Math.random() * 10).toFixed(2), // Random between 25–35°C
      humidity: (40 + Math.random() * 20).toFixed(2),   // Random between 40–60%
      timestamp: new Date().toISOString(),
    };

    // Publish data as JSON
    client.publish(topic, JSON.stringify(sensorData));
    console.log("📤 Published:", sensorData);
  }, 5000);
});

// Error handling
client.on("error", (err) => {
  console.error("❌ MQTT Error:", err);
  client.end();
});
