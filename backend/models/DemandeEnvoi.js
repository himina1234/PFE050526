// backend/models/DemandeEnvoi.js
const mongoose = require("mongoose");

const demandeEnvoiSchema = new mongoose.Schema(
  {
    centreId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    centreNom: { type: String, default: "" },
    apprenantsIds: [
      { type: mongoose.Schema.Types.ObjectId, ref: "ApprenantCentre" },
    ],
    apprenantsCount: { type: Number, default: 0 },
    fichierNom: { type: String, default: "" }, // ← AJOUTER
    apprenantsData: { type: Array, default: [] }, // ← AJOUTER
    statut: {
      type: String,
      enum: ["en_attente", "traite", "refuse"],
      default: "en_attente",
    },
    messageAdmin: { type: String, default: "" },
    traitePar: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    traiteLe: { type: Date, default: null },
    createdAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("DemandeEnvoi", demandeEnvoiSchema);
