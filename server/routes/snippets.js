const express = require("express");
const mongoose = require("mongoose");
const Snippet = require("../models/Snippet");

const router = express.Router();

// Every request must say whose snippets it is about.
function requireOwner(req, res, next) {
  const id = req.get("x-owner-id");
  if (!id || !/^[a-zA-Z0-9-]{8,64}$/.test(id)) {
    return res.status(400).json({ error: "Missing or invalid x-owner-id header" });
  }
  req.ownerId = id;
  next();
}

// Clean up and validate user input. Returns { data } or { error }.
function parseBody(body = {}) {
  const data = {
    title: String(body.title ?? "").trim(),
    command: String(body.command ?? "").trim(),
    language: String(body.language ?? "").trim() || "Other",
    description: String(body.description ?? "").trim(),
    tags: Array.isArray(body.tags)
      ? [...new Set(body.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean))].slice(0, 10)
      : [],
  };
  if (!data.title) return { error: "Title is required" };
  if (!data.command) return { error: "Command is required" };
  if (data.title.length > 120) return { error: "Title must be 120 characters or fewer" };
  if (data.command.length > 5000) return { error: "Command must be 5000 characters or fewer" };
  if (data.language.length > 40) return { error: "Language must be 40 characters or fewer" };
  if (data.description.length > 500) return { error: "Description must be 500 characters or fewer" };
  return { data };
}

const validId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ error: "Snippet not found" });
  }
  next();
};

router.use(requireOwner);

// GET /api/snippets - all snippets for this owner, starred first, newest first
router.get("/", async (req, res, next) => {
  try {
    const snippets = await Snippet.find({ ownerId: req.ownerId }).sort({ starred: -1, createdAt: -1 });
    res.json(snippets);
  } catch (err) {
    next(err);
  }
});

// POST /api/snippets - create
router.post("/", async (req, res, next) => {
  try {
    const { data, error } = parseBody(req.body);
    if (error) return res.status(400).json({ error });
    const snippet = await Snippet.create({ ...data, ownerId: req.ownerId });
    res.status(201).json(snippet);
  } catch (err) {
    next(err);
  }
});

// PUT /api/snippets/:id - edit
router.put("/:id", validId, async (req, res, next) => {
  try {
    const { data, error } = parseBody(req.body);
    if (error) return res.status(400).json({ error });
    const snippet = await Snippet.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.ownerId },
      data,
      { new: true, runValidators: true }
    );
    if (!snippet) return res.status(404).json({ error: "Snippet not found" });
    res.json(snippet);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/snippets/:id/star - star or unstar
router.patch("/:id/star", validId, async (req, res, next) => {
  try {
    if (typeof req.body.starred !== "boolean") {
      return res.status(400).json({ error: "starred must be true or false" });
    }
    const snippet = await Snippet.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.ownerId },
      { starred: req.body.starred },
      { new: true }
    );
    if (!snippet) return res.status(404).json({ error: "Snippet not found" });
    res.json(snippet);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/snippets/:id
router.delete("/:id", validId, async (req, res, next) => {
  try {
    const result = await Snippet.deleteOne({ _id: req.params.id, ownerId: req.ownerId });
    if (result.deletedCount === 0) return res.status(404).json({ error: "Snippet not found" });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
