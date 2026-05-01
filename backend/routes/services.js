// backend/routes/services.js
const express = require("express");
const router = express.Router();
const Service = require("../models/Service");

// GET - Tous les services
router.get("/", async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: -1 });
    console.log("✅ GET services:", services.length);
    res.json({ success: true, data: services });
  } catch (error) {
    console.error("❌ Erreur GET services:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Service par ID
router.get("/:id", async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res
        .status(404)
        .json({ success: false, message: "Service non trouvé" });
    }
    res.json({ success: true, data: service });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST - Créer un service
router.post("/", async (req, res) => {
  try {
    console.log("📝 Création service - Body reçu:", req.body);

    const { nom, description, icon } = req.body;

    if (!nom) {
      return res.status(400).json({
        success: false,
        message: "Le nom du service est requis",
      });
    }

    // Vérifier si le service existe déjà
    const existing = await Service.findOne({ nom });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Un service avec ce nom existe déjà",
      });
    }

    const service = new Service({
      nom,
      description: description || "",
      icon: icon || "Building2",
    });

    await service.save();
    console.log("✅ Service créé:", service);
    res.status(201).json({ success: true, data: service });
  } catch (error) {
    console.error("❌ Erreur création service:", error);
    res.status(400).json({ success: false, message: error.message });
  }
});

// PUT - Mettre à jour un service
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { nom, description, icon } = req.body;

    console.log("📝 Mise à jour service:", id, req.body);

    const service = await Service.findByIdAndUpdate(
      id,
      { nom, description, icon },
      { new: true, runValidators: true },
    );

    if (!service) {
      return res
        .status(404)
        .json({ success: false, message: "Service non trouvé" });
    }

    console.log("✅ Service mis à jour:", service);
    res.json({ success: true, data: service });
  } catch (error) {
    console.error("❌ Erreur mise à jour service:", error);
    res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE - Supprimer un service
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    console.log("🗑️ Suppression service:", id);

    const service = await Service.findByIdAndDelete(id);

    if (!service) {
      return res
        .status(404)
        .json({ success: false, message: "Service non trouvé" });
    }

    console.log("✅ Service supprimé:", service);
    res.json({ success: true, message: "Service supprimé" });
  } catch (error) {
    console.error("❌ Erreur suppression service:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
