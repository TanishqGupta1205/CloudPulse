
const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["Operational", "Degraded", "Outage"],
      default: "Operational",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Service", serviceSchema);
