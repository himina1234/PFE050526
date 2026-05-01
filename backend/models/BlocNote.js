const mongoose = require("mongoose");

const sousTacheSchema = new mongoose.Schema({
  id: Number,
  texte: String,
  completed: { type: Boolean, default: false },
});

const blocNoteSchema = new mongoose.Schema(
  {
    apprenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    titre: { type: String, required: true },
    contenu: { type: String, default: "" },
    type: {
      type: String,
      enum: ["question", "exercice", "resume", "important", "todo"],
      default: "todo",
    },
    importance: {
      type: String,
      enum: ["haute", "moyenne", "basse"],
      default: "moyenne",
    },
    date: { type: Date, default: Date.now },
    deadline: { type: Date, default: null },
    completed: { type: Boolean, default: false },
    pinned: { type: Boolean, default: false },
    tags: [String],
    sousTaches: [sousTacheSchema],
    progression: { type: Number, default: 0, min: 0, max: 100 },
    archived: { type: Boolean, default: false },
    formationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Formation",
      default: null,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("BlocNote", blocNoteSchema);
