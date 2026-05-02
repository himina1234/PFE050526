// backend/routes/contenuFormation.js - Version complète et propre
const express = require("express");
const router = express.Router({ mergeParams: true });
const mongoose = require("mongoose");

// ============ SCHÉMAS ============

const missionSchema = new mongoose.Schema({
  formationId: { type: String, required: true },
  titre: { type: String, required: true },
  description: { type: String, required: true },
  objectifs: [{ type: String }],
  duree: { type: String, default: "" },
  ordre: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

const exerciceSchema = new mongoose.Schema({
  titre: { type: String, required: true },
  description: { type: String, default: "" },
  enonce: { type: String, required: true },
  donnees: { type: mongoose.Schema.Types.Mixed, default: {} },
  solution: { type: mongoose.Schema.Types.Mixed, default: {} },
  type: { type: String, enum: ["pratique", "theorique"], default: "pratique" },
  validationType: {
    type: String,
    enum: ["auto", "qcm", "manuel"],
    default: "manuel",
  },
  ordre: { type: Number, default: 0 },
});

const activiteSchema = new mongoose.Schema({
  formationId: { type: String, required: true },
  titre: { type: String, required: true },
  description: { type: String, required: true },
  objectifs: [{ type: String }],
  duree: { type: String, default: "" },
  ordre: { type: Number, default: 0 },
  exercices: [exerciceSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const ressourceSchema = new mongoose.Schema({
  formationId: { type: String, required: true },
  titre: { type: String, required: true },
  type: {
    type: String,
    enum: ["document", "video", "lien", "pdf"],
    default: "document",
  },
  url: { type: String, required: true },
  description: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
});

const soumissionSchema = new mongoose.Schema({
  formationId: { type: String, required: true },
  activiteId: { type: String, required: true },
  exerciceId: { type: String, required: true },
  apprenantId: { type: String, required: true },
  apprenantNom: { type: String, required: true },
  reponse: { type: mongoose.Schema.Types.Mixed, required: true },
  note: { type: Number, default: null },
  feedback: { type: String, default: "" },
  soumisLe: { type: Date, default: Date.now },
  corrigeLe: { type: Date },
});

const activiteSoumissionSchema = new mongoose.Schema({
  formationId: { type: String, required: true },
  activiteId: { type: String, required: true },
  activiteTitre: { type: String, required: true },
  apprenantId: { type: String, required: true },
  apprenantNom: { type: String, required: true },
  reponses: [
    {
      exerciceId: { type: String, required: true },
      exerciceTitre: { type: String, required: true },
      reponse: { type: mongoose.Schema.Types.Mixed, required: true },
      note: { type: Number, default: null },
      submittedAt: { type: Date, default: Date.now },
    },
  ],
  statut: {
    type: String,
    enum: ["en_attente", "corrige"],
    default: "en_attente",
  },
  moyenne: { type: Number, default: null },
  feedback: { type: String, default: "" },
  soumisLe: { type: Date, default: Date.now },
  corrigeLe: { type: Date },
});

const Mission = mongoose.model("Mission", missionSchema);
const Activite = mongoose.model("Activite", activiteSchema);
const Ressource = mongoose.model("Ressource", ressourceSchema);
const Soumission = mongoose.model("Soumission", soumissionSchema);
const ActiviteSoumission = mongoose.model(
  "ActiviteSoumission",
  activiteSoumissionSchema,
);

// ============ ROUTES ACTIVITÉS ============

router.get("/:formationId/activites", async (req, res) => {
  try {
    const activites = await Activite.find({
      formationId: req.params.formationId,
    }).sort({ ordre: 1 });
    res.json({ success: true, data: activites });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/:formationId/activites/:activiteId", async (req, res) => {
  try {
    const activite = await Activite.findOne({
      _id: req.params.activiteId,
      formationId: req.params.formationId,
    });
    if (!activite)
      return res
        .status(404)
        .json({ success: false, message: "Activité non trouvée" });
    res.json({ success: true, data: activite });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/:formationId/activites", async (req, res) => {
  try {
    const activite = new Activite({
      ...req.body,
      formationId: req.params.formationId,
      exercices: req.body.exercices || [],
    });
    await activite.save();
    res.status(201).json({ success: true, data: activite });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.put("/:formationId/activites/:activiteId", async (req, res) => {
  try {
    const activite = await Activite.findOneAndUpdate(
      { _id: req.params.activiteId, formationId: req.params.formationId },
      { ...req.body, updatedAt: new Date() },
      { new: true },
    );
    if (!activite)
      return res
        .status(404)
        .json({ success: false, message: "Activité non trouvée" });
    res.json({ success: true, data: activite });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete("/:formationId/activites/:activiteId", async (req, res) => {
  try {
    const activite = await Activite.findOneAndDelete({
      _id: req.params.activiteId,
      formationId: req.params.formationId,
    });
    if (!activite)
      return res
        .status(404)
        .json({ success: false, message: "Activité non trouvée" });
    res.json({ success: true, message: "Activité supprimée" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ ROUTES EXERCICES ============

router.post(
  "/:formationId/activites/:activiteId/exercices",
  async (req, res) => {
    try {
      const activite = await Activite.findOne({
        _id: req.params.activiteId,
        formationId: req.params.formationId,
      });
      if (!activite)
        return res
          .status(404)
          .json({ success: false, message: "Activité non trouvée" });

      const nouvelExercice = {
        titre: req.body.titre,
        description: req.body.description || "",
        enonce: req.body.enonce,
        type: req.body.type || "pratique",
        validationType: req.body.validationType || "manuel",
        donnees: req.body.donnees || {},
        solution: req.body.solution || {},
        ordre: activite.exercices.length + 1,
      };

      activite.exercices.push(nouvelExercice);
      activite.updatedAt = new Date();
      await activite.save();

      res.status(201).json({
        success: true,
        data: activite.exercices[activite.exercices.length - 1],
      });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },
);

router.put(
  "/:formationId/activites/:activiteId/exercices/:exerciceId",
  async (req, res) => {
    try {
      const activite = await Activite.findOne({
        _id: req.params.activiteId,
        formationId: req.params.formationId,
      });
      if (!activite)
        return res
          .status(404)
          .json({ success: false, message: "Activité non trouvée" });

      const exerciceIndex = activite.exercices.findIndex(
        (e) => e._id.toString() === req.params.exerciceId,
      );
      if (exerciceIndex === -1)
        return res
          .status(404)
          .json({ success: false, message: "Exercice non trouvé" });

      activite.exercices[exerciceIndex] = {
        ...activite.exercices[exerciceIndex].toObject(),
        ...req.body,
      };
      activite.updatedAt = new Date();
      await activite.save();

      res.json({ success: true, data: activite.exercices[exerciceIndex] });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },
);

router.delete(
  "/:formationId/activites/:activiteId/exercices/:exerciceId",
  async (req, res) => {
    try {
      const activite = await Activite.findOne({
        _id: req.params.activiteId,
        formationId: req.params.formationId,
      });
      if (!activite)
        return res
          .status(404)
          .json({ success: false, message: "Activité non trouvée" });

      activite.exercices = activite.exercices.filter(
        (e) => e._id.toString() !== req.params.exerciceId,
      );
      activite.updatedAt = new Date();
      await activite.save();

      res.json({ success: true, message: "Exercice supprimé" });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

// ============ ROUTES RESSOURCES ============

router.get("/:formationId/ressources", async (req, res) => {
  try {
    const ressources = await Ressource.find({
      formationId: req.params.formationId,
    }).sort({ createdAt: -1 });
    res.json({ success: true, data: ressources });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/:formationId/ressources", async (req, res) => {
  try {
    const ressource = new Ressource({
      ...req.body,
      formationId: req.params.formationId,
    });
    await ressource.save();
    res.status(201).json({ success: true, data: ressource });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete("/ressources/:ressourceId", async (req, res) => {
  try {
    await Ressource.findByIdAndDelete(req.params.ressourceId);
    res.json({ success: true, message: "Ressource supprimée" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ ROUTES MISSIONS ============

router.get("/:formationId/missions", async (req, res) => {
  try {
    const missions = await Mission.find({
      formationId: req.params.formationId,
    }).sort({ ordre: 1 });
    res.json({ success: true, data: missions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/:formationId/missions", async (req, res) => {
  try {
    const mission = new Mission({
      ...req.body,
      formationId: req.params.formationId,
    });
    await mission.save();
    res.status(201).json({ success: true, data: mission });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete("/missions/:missionId", async (req, res) => {
  try {
    await Mission.findByIdAndDelete(req.params.missionId);
    res.json({ success: true, message: "Mission supprimée" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ ROUTES SOUMISSIONS (SIMPLE) ============

router.post("/soumettre", async (req, res) => {
  try {
    console.log("📥 Soumission reçue:", req.body);
    const soumission = new Soumission({
      formationId: req.body.formationId,
      activiteId: req.body.activiteId,
      exerciceId: req.body.exerciceId,
      apprenantId: req.body.apprenantId,
      apprenantNom: req.body.apprenantNom,
      reponse: req.body.reponse,
      note: req.body.note || null,
      feedback: req.body.feedback || "",
      soumisLe: new Date(),
    });
    await soumission.save();
    console.log("✅ Soumission enregistrée avec ID:", soumission._id);
    res.status(201).json({
      success: true,
      data: soumission,
      message: "Soumission enregistrée",
    });
  } catch (error) {
    console.error("❌ Erreur:", error);
    res.status(400).json({ success: false, message: error.message });
  }
});

router.get("/soumissions/:apprenantId", async (req, res) => {
  try {
    const soumissions = await Soumission.find({
      apprenantId: req.params.apprenantId,
    }).sort({ soumisLe: -1 });
    res.json({ success: true, data: soumissions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put("/soumission/:soumissionId/corriger", async (req, res) => {
  try {
    const { note, feedback } = req.body;
    const soumission = await Soumission.findByIdAndUpdate(
      req.params.soumissionId,
      { note, feedback, corrigeLe: new Date() },
      { new: true },
    );
    res.json({ success: true, data: soumission });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// ============ ROUTES SOUMISSIONS D'ACTIVITÉS COMPLÈTES ============

router.post("/soumettre-activite", async (req, res) => {
  try {
    console.log("📥 Réception activité complète:", req.body);

    let totalNotes = 0;
    let notesCount = 0;

    req.body.reponses.forEach((reponse) => {
      if (reponse.note !== null && reponse.note !== undefined) {
        totalNotes += reponse.note;
        notesCount++;
      }
    });

    const moyenne = notesCount > 0 ? totalNotes / notesCount : null;

    const soumission = new ActiviteSoumission({
      formationId: req.body.formationId,
      activiteId: req.body.activiteId,
      activiteTitre: req.body.activiteTitre,
      apprenantId: req.body.apprenantId,
      apprenantNom: req.body.apprenantNom,
      reponses: req.body.reponses,
      moyenne: moyenne,
      soumisLe: new Date(),
      statut: "en_attente",
    });

    await soumission.save();
    console.log("✅ Activité soumise avec ID:", soumission._id);
    res.status(201).json({
      success: true,
      data: soumission,
      message: "Activité soumise avec succès",
    });
  } catch (error) {
    console.error("❌ Erreur:", error);
    res.status(400).json({ success: false, message: error.message });
  }
});

// GET - Toutes les soumissions d'activités pour une formation
router.get("/:formationId/soumissions-activites", async (req, res) => {
  try {
    console.log(
      `📡 Récupération soumissions pour formation: ${req.params.formationId}`,
    );
    const soumissions = await ActiviteSoumission.find({
      formationId: req.params.formationId,
    }).sort({ soumisLe: -1 });
    res.json({ success: true, data: soumissions });
  } catch (error) {
    console.error("Erreur:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Soumissions d'un apprenant pour une formation
router.get(
  "/:formationId/soumissions-activites/apprenant/:apprenantId",
  async (req, res) => {
    try {
      console.log(
        `📡 Récupération soumissions pour formation: ${req.params.formationId}, apprenant: ${req.params.apprenantId}`,
      );
      const soumissions = await ActiviteSoumission.find({
        formationId: req.params.formationId,
        apprenantId: req.params.apprenantId,
      }).sort({ soumisLe: -1 });
      res.json({ success: true, data: soumissions });
    } catch (error) {
      console.error("Erreur:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

// GET - Une soumission spécifique
router.get("/soumission-activite/:soumissionId", async (req, res) => {
  try {
    const soumission = await ActiviteSoumission.findById(
      req.params.soumissionId,
    );
    if (!soumission) {
      return res
        .status(404)
        .json({ success: false, message: "Soumission non trouvée" });
    }
    res.json({ success: true, data: soumission });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT - Corriger une activité soumise
router.put(
  "/:formationId/soumettre-activite/:soumissionId/corriger",
  async (req, res) => {
    try {
      console.log(`📡 Correction soumission: ${req.params.soumissionId}`);
      const { reponses, moyenne, feedback } = req.body;

      const soumission = await ActiviteSoumission.findByIdAndUpdate(
        req.params.soumissionId,
        {
          reponses: reponses,
          moyenne: moyenne,
          feedback: feedback,
          statut: "corrige",
          corrigeLe: new Date(),
        },
        { new: true },
      );

      if (!soumission) {
        return res
          .status(404)
          .json({ success: false, message: "Soumission non trouvée" });
      }

      res.json({ success: true, data: soumission });
    } catch (error) {
      console.error("Erreur correction:", error);
      res.status(400).json({ success: false, message: error.message });
    }
  },
);

// ... vos routes existantes ...

// ============ ROUTES SOUMISSIONS D'ACTIVITÉS COMPLÈTES ============

// Route existante (sans formationId)
router.post("/soumettre-activite", async (req, res) => {
  // ... code existant ...
});

// NOUVELLE ROUTE (avec formationId) - AJOUTER CE CODE
router.post("/:formationId/soumettre-activite", async (req, res) => {
  try {
    console.log(
      "📥 Réception activité complète pour formation:",
      req.params.formationId,
    );

    let totalNotes = 0;
    let notesCount = 0;

    req.body.reponses.forEach((reponse) => {
      if (reponse.note !== null && reponse.note !== undefined) {
        totalNotes += reponse.note;
        notesCount++;
      }
    });

    const moyenne = notesCount > 0 ? totalNotes / notesCount : null;

    const soumission = new ActiviteSoumission({
      formationId: req.params.formationId,
      activiteId: req.body.activiteId,
      activiteTitre: req.body.activiteTitre,
      apprenantId: req.body.apprenantId,
      apprenantNom: req.body.apprenantNom,
      reponses: req.body.reponses,
      moyenne: moyenne,
      soumisLe: new Date(),
      statut: "en_attente",
    });

    await soumission.save();
    console.log("✅ Activité soumise avec ID:", soumission._id);

    res.status(201).json({
      success: true,
      data: soumission,
      message: "Activité soumise avec succès",
    });
  } catch (error) {
    console.error("❌ Erreur:", error);
    res.status(400).json({ success: false, message: error.message });
  }
});

module.exports = router;

module.exports = router;
