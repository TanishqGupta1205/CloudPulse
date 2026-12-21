const express = require("express");
const mongoose = require("mongoose");
const Incident = require("../models/Incident");
const Service = require("../models/Service");

const router = express.Router();
const allowedFields = new Set([
  "title",
  "description",
  "severity",
  "status",
  "service",
]);

function isValidId(id) {
  return mongoose.isValidObjectId(id);
}

function sendError(res, error) {
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: error.message });
  }

  console.error("Incident route error:", error);
  return res.status(500).json({ message: "An unexpected error occurred" });
}

async function ensureServiceExists(serviceId) {
  if (!isValidId(serviceId)) {
    return { status: 400, message: "Invalid service ID" };
  }

  const service = await Service.findById(serviceId);
  return service ? null : { status: 404, message: "Service not found" };
}

// GET /api/incidents — list incidents with their associated services.
router.get("/", async (req, res) => {
  try {
    const incidents = await Incident.find()
      .populate("service")
      .sort({ createdAt: -1 });

    return res.status(200).json(incidents);
  } catch (error) {
    return sendError(res, error);
  }
});

// GET /api/incidents/:id — get one incident with its associated service.
router.get("/:id", async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid incident ID" });
    }

    const incident = await Incident.findById(req.params.id).populate("service");
    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }

    return res.status(200).json(incident);
  } catch (error) {
    return sendError(res, error);
  }
});

// POST /api/incidents — create an incident.
router.post("/", async (req, res) => {
  try {
    const { title, description, severity, status, service } = req.body ?? {};

    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ message: "A non-empty title is required" });
    }
    if (typeof description !== "string" || !description.trim()) {
      return res.status(400).json({ message: "A non-empty description is required" });
    }
    if (!service) {
      return res.status(400).json({ message: "A service ID is required" });
    }

    const serviceError = await ensureServiceExists(service);
    if (serviceError) {
      return res.status(serviceError.status).json({ message: serviceError.message });
    }

    const incident = await Incident.create({
      title: title.trim(),
      description: description.trim(),
      severity,
      status,
      service,
    });

    await incident.populate("service");
    return res.status(201).json(incident);
  } catch (error) {
    return sendError(res, error);
  }
});

// PUT /api/incidents/:id — update provided incident fields.
router.put("/:id", async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid incident ID" });
    }

    const updates = req.body;
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      return res.status(400).json({ message: "Request body must be a JSON object" });
    }

    const fields = Object.keys(updates);
    if (fields.length === 0) {
      return res.status(400).json({ message: "Provide at least one field to update" });
    }
    const unsupportedFields = fields.filter((field) => !allowedFields.has(field));
    if (unsupportedFields.length > 0) {
      return res.status(400).json({
        message: `Unsupported field(s): ${unsupportedFields.join(", ")}`,
      });
    }

    if (Object.hasOwn(updates, "title") &&
        (typeof updates.title !== "string" || !updates.title.trim())) {
      return res.status(400).json({ message: "Title must be a non-empty string" });
    }
    if (Object.hasOwn(updates, "description") &&
        (typeof updates.description !== "string" || !updates.description.trim())) {
      return res.status(400).json({ message: "Description must be a non-empty string" });
    }
    if (Object.hasOwn(updates, "service")) {
      const serviceError = await ensureServiceExists(updates.service);
      if (serviceError) {
        return res.status(serviceError.status).json({ message: serviceError.message });
      }
    }

    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }

    for (const [field, value] of Object.entries(updates)) {
      incident[field] = field === "title" || field === "description"
        ? value.trim()
        : value;
    }

    await incident.save();
    await incident.populate("service");
    return res.status(200).json(incident);
  } catch (error) {
    return sendError(res, error);
  }
});

// DELETE /api/incidents/:id — remove an incident.
router.delete("/:id", async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid incident ID" });
    }

    const incident = await Incident.findByIdAndDelete(req.params.id);
    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }

    return res.status(200).json({ message: "Incident deleted successfully" });
  } catch (error) {
    return sendError(res, error);
  }
});

module.exports = router;
