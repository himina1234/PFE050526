// backend/models/Affectation.js
const mongoose = require("mongoose");

const affectationSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: [true, "L'userId est requis"],
      trim: true,
    },
    userNom: {
      type: String,
      required: [true, "Le nom de l'utilisateur est requis"],
      trim: true,
    },
    userType: {
      type: String,
      enum: {
        values: ["apprenants", "formateurs-ap", "formateurs-etab"],
        message: "Type d'utilisateur invalide",
      },
      required: [true, "Le type d'utilisateur est requis"],
    },
    // Anciens champs (formations) - conservés pour compatibilité mais rendus optionnels
    formationId: {
      type: String,
      trim: true,
    },
    formationTitre: {
      type: String,
      trim: true,
    },
    // Nouveaux champs pour les services
    serviceId: {
      type: String,
      trim: true,
    },
    serviceNom: {
      type: String,
      trim: true,
    },
    dateAffectation: {
      type: Date,
      default: Date.now,
    },
    statut: {
      type: String,
      enum: {
        values: ["active", "terminee", "annulee"],
        message: "Statut invalide",
      },
      default: "active",
    },
  },
  {
    timestamps: true,
  },
);

// Index pour améliorer les performances des requêtes
affectationSchema.index({ userId: 1, formationId: 1 });
affectationSchema.index({ userId: 1, serviceId: 1 });
affectationSchema.index({ formationId: 1 });
affectationSchema.index({ serviceId: 1 });
affectationSchema.index({ userType: 1 });
affectationSchema.index({ statut: 1 });

module.exports = mongoose.model("Affectation", affectationSchema);
