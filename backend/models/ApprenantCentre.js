// backend/models/ApprenantCentre.js
const mongoose = require("mongoose");

const apprenantCentreSchema = new mongoose.Schema(
  {
    matricule: { type: String, unique: true, sparse: true },
    nom: { type: String, required: true },
    prenom: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    telephone: { type: String, default: "" },
    centreId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    centreNom: { type: String, default: "" },
    formation: { type: String, default: "" },
    niveau: { type: String, default: "debutant" },
    statut: {
      type: String,
      enum: ["en_attente", "envoye", "valide", "refuse"],
      default: "en_attente",
    },
    envoyeAdmin: { type: Boolean, default: false },
    envoyeAdminAt: { type: Date, default: null },
    valideAdmin: { type: Boolean, default: false },
    valideAdminAt: { type: Date, default: null },
    commentaireAdmin: { type: String, default: "" },
    dateNaissance: { type: Date, default: null },
    adresse: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  },
);

// Générer le matricule automatiquement
apprenantCentreSchema.pre("save", async function (next) {
  if (!this.matricule) {
    const year = new Date().getFullYear();
    const count = await mongoose
      .model("ApprenantCentre")
      .countDocuments({ matricule: { $regex: `^CTR${year}` } });
    this.matricule = `CTR${year}${String(count + 1).padStart(4, "0")}`;
    console.log(`📝 Matricule généré: ${this.matricule}`);
  }
  next();
});

module.exports = mongoose.model("ApprenantCentre", apprenantCentreSchema);
