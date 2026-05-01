// backend/routes/affectations.js
const express = require("express");
const router = express.Router();
const Affectation = require("../models/Affectation");

// GET - Toutes les affectations
router.get("/", async (req, res) => {
  try {
    const affectations = await Affectation.find().sort({ createdAt: -1 });
    console.log("✅ GET affectations:", affectations.length);
    res.json({ success: true, data: affectations });
  } catch (error) {
    console.error("❌ Erreur GET affectations:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST - Créer une affectation
router.post("/", async (req, res) => {
  try {
    console.log("📝 Création affectation - Body reçu:", req.body);

    const {
      userId,
      userNom,
      userType,
      formationId,
      formationTitre,
      serviceId,
      serviceNom,
      dateAffectation,
      statut,
    } = req.body;

    // Validation: soit formationId soit serviceId doit être présent
    if (!userId || !userNom || !userType) {
      return res.status(400).json({
        success: false,
        message: "Champs requis manquants: userId, userNom, userType",
      });
    }

    if (!formationId && !serviceId) {
      return res.status(400).json({
        success: false,
        message: "Veuillez fournir soit formationId soit serviceId",
      });
    }

    const affectationData = {
      userId,
      userNom,
      userType,
      dateAffectation: dateAffectation || new Date(),
      statut: statut || "active",
    };

    // Ajouter les champs formation si présents
    if (formationId) affectationData.formationId = formationId;
    if (formationTitre) affectationData.formationTitre = formationTitre;

    // Ajouter les champs service si présents
    if (serviceId) affectationData.serviceId = serviceId;
    if (serviceNom) affectationData.serviceNom = serviceNom;

    const affectation = new Affectation(affectationData);
    await affectation.save();
    console.log("✅ Affectation créée:", affectation);
    res.status(201).json({ success: true, data: affectation });
  } catch (error) {
    console.error("❌ Erreur création affectation:", error);
    res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE - Supprimer une affectation
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    console.log("🗑️ Suppression affectation:", id);

    const deleted = await Affectation.findByIdAndDelete(id);

    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, message: "Affectation non trouvée" });
    }

    console.log("✅ Affectation supprimée:", deleted);
    res.json({
      success: true,
      message: "Affectation supprimée",
      data: deleted,
    });
  } catch (error) {
    console.error("❌ Erreur suppression:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT - Mettre à jour le statut
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { statut } = req.body;

    console.log("📝 Mise à jour affectation:", id, "statut:", statut);

    const affectation = await Affectation.findByIdAndUpdate(
      id,
      { statut },
      { new: true, runValidators: true },
    );

    if (!affectation) {
      return res
        .status(404)
        .json({ success: false, message: "Affectation non trouvée" });
    }

    console.log("✅ Affectation mise à jour:", affectation);
    res.json({ success: true, data: affectation });
  } catch (error) {
    console.error("❌ Erreur mise à jour:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Affectations par formation (pour compatibilité)
router.get("/formation/:formationId", async (req, res) => {
  try {
    const { formationId } = req.params;
    const affectations = await Affectation.find({
      formationId,
      statut: "active",
    });
    res.json({ success: true, data: affectations });
  } catch (error) {
    console.error("❌ Erreur:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Affectations par service (NOUVEAU)
router.get("/service/:serviceId", async (req, res) => {
  try {
    const { serviceId } = req.params;
    const affectations = await Affectation.find({
      serviceId,
      statut: "active",
    });
    res.json({ success: true, data: affectations });
  } catch (error) {
    console.error("❌ Erreur:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Affectations par utilisateur
router.get("/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const affectations = await Affectation.find({ userId, statut: "active" });
    res.json({ success: true, data: affectations });
  } catch (error) {
    console.error("❌ Erreur:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE - Supprimer toutes les affectations d'un utilisateur (utile pour changement de service)
router.delete("/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await Affectation.deleteMany({ userId, statut: "active" });
    console.log(
      `🗑️ Suppression de ${result.deletedCount} affectations pour l'utilisateur ${userId}`,
    );
    res.json({
      success: true,
      message: `${result.deletedCount} affectation(s) supprimée(s)`,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error("❌ Erreur suppression:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});
// DELETE - Supprimer toutes les affectations d'un utilisateur (pour mise à jour)
router.delete("/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await Affectation.deleteMany({
      userId: userId,
      userType: "apprenants",
      statut: "active",
    });
    console.log(
      `🗑️ Suppression de ${result.deletedCount} affectations pour l'utilisateur ${userId}`,
    );
    res.json({
      success: true,
      message: `${result.deletedCount} affectation(s) supprimée(s)`,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error("❌ Erreur suppression:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
