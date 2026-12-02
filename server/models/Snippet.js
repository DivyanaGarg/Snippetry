const mongoose = require("mongoose");

const snippetSchema = new mongoose.Schema(
  {
    // Random id generated in each visitor's browser, so everyone sees only their own snippets.
    ownerId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    command: { type: String, required: true, trim: true, maxlength: 5000 },
    language: { type: String, default: "Other", trim: true, maxlength: 40 },
    description: { type: String, default: "", trim: true, maxlength: 500 },
    tags: { type: [String], default: [] },
    starred: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Snippet", snippetSchema);
