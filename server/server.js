
const express = require("express");
const mongoose = require("mongoose");
const incidentRoutes = require("./routes/incidentRoutes");
const cors = require("cors");
require("dotenv").config();

const app = express();

const serviceRoutes = require("./routes/serviceRoutes");

app.use(cors());
app.use(express.json());

// Register Service Routes
app.use("/api/services", serviceRoutes);
app.use("/api/incidents", incidentRoutes);
// Home route
app.get("/", (req, res) => {
  res.send("CloudPulse API is running!");
});

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully!");

    app.listen(process.env.PORT || 5000, () => {
      console.log("CloudPulse server running on port 5000");
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
