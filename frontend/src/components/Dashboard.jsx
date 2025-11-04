
import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";
import axios from "axios";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

// ✅ Connect to backend socket
const socket = io("http://localhost:5000");

const Dashboard = () => {
  const [data, setData] = useState([]);
  const [latest, setLatest] = useState({});

  // Fetch stored data + setup live listener
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/data");
        setData(res.data);
        if (res.data.length > 0) setLatest(res.data[res.data.length - 1]);
      } catch (err) {
        console.error("❌ Error fetching data:", err);
      }
    };

    fetchData();

    // Listen for real-time sensor data
    socket.on("sensorData", (newData) => {
      console.log("📡 Live data received:", newData);
      setLatest(newData);
      setData((prev) => [...prev.slice(-19), newData]); // keep last 20 readings
    });

    return () => socket.off("sensorData");
  }, []);

  const chartData = {
    labels: data.map((d) => new Date(d.timestamp).toLocaleTimeString()),
    datasets: [
      {
        label: "Temperature (°C)",
        data: data.map((d) => d.temperature),
        borderColor: "red",
        fill: false,
      },
      {
        label: "Humidity (%)",
        data: data.map((d) => d.humidity),
        borderColor: "blue",
        fill: false,
      },
    ],
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#f4f6f8",
        fontFamily: "'Roboto', sans-serif",
        padding: "20px",
      }}
    >
      <div
        style={{
          width: "90%",
          maxWidth: "900px",
          background: "#fff",
          borderRadius: "15px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
          padding: "30px",
        }}
      >
        <h1 style={{ textAlign: "center", marginBottom: "30px", color: "#333" }}>
          IoT Real-Time Dashboard
        </h1>

        {/* Latest readings */}
        <div style={{ display: "flex", justifyContent: "space-around", marginBottom: "40px" }}>
          <div
            style={{
              background: "#ffe5e5",
              padding: "20px",
              borderRadius: "10px",
              textAlign: "center",
              flex: 1,
              margin: "0 10px",
            }}
          >
            <h3>Temperature</h3>
            <p style={{ fontSize: "1.5rem", fontWeight: "bold", color: "red" }}>
              {latest.temperature ?? "--"} °C
            </p>
            {latest.temperature > 30 && (
              <p style={{ color: "darkred", fontWeight: "bold" }}>⚠️ High!</p>
            )}
          </div>

          <div
            style={{
              background: "#e5f0ff",
              padding: "20px",
              borderRadius: "10px",
              textAlign: "center",
              flex: 1,
              margin: "0 10px",
            }}
          >
            <h3>Humidity</h3>
            <p style={{ fontSize: "1.5rem", fontWeight: "bold", color: "blue" }}>
              {latest.humidity ?? "--"} %
            </p>
            {latest.humidity > 70 && (
              <p style={{ color: "darkblue", fontWeight: "bold" }}>⚠️ High!</p>
            )}
          </div>
        </div>

        {/* Chart */}
        <div style={{ width: "100%", height: "400px" }}>
          <Line data={chartData} options={{ responsive: true, maintainAspectRatio: false }} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
