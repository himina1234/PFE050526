// backend/routes/centre.js
const express = require("express");
const router = express.Router();
const multer = require("multer");
const XLSX = require("xlsx");
const mongoose = require("mongoose");
const { authMiddleware } = require("../middlewares/authMiddleware");
const ApprenantCentre = require("../models/ApprenantCentre");
const DemandeEnvoi = require("../models/DemandeEnvoi");

// Configuration multer
const upload = multer({ storage: multer.memoryStorage() });

// IMPORT - Importer des apprenants depuis Excel (stockés dans ApprenantCentre)
router.post(
  "/import-apprenants",
  authMiddleware,
  upload.single("file"),
  async (req, res) => {
    try {
      console.log("📥 Import apprenants - Début");

      if (!req.file) {
        return res
          .status(400)
          .json({ success: false, message: "Aucun fichier fourni" });
      }

      const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(worksheet);

      console.log(`📊 ${data.length} lignes trouvées`);

      let importedCount = 0;
      let updatedCount = 0;
      let skippedCount = 0;

      // Récupérer les infos du centre (depuis User, juste pour le nom)
      const User = mongoose.model("User");
      const centre = await User.findById(req.userId);
      const centreNom = centre.nomEtablissement || centre.nom || "Centre";

      for (const row of data) {
        try {
          const email = row.Email || row.email;
          const nom = row.Nom || row.nom;
          const prenom = row.Prénom || row.prenom;
          const telephone = row.Téléphone || row.telephone;
          const role = row.Rôle || row.role;

          // Vérifier si c'est un apprenant
          if (role !== "Apprenant" && role !== "apprenant") {
            skippedCount++;
            continue;
          }

          if (!email) {
            continue;
          }

          // Vérifier si l'apprenant existe déjà dans la table ApprenantCentre
          const existing = await ApprenantCentre.findOne({ email });

          if (existing) {
            // Mettre à jour les informations
            existing.nom = nom || existing.nom;
            existing.prenom = prenom || existing.prenom;
            existing.telephone = telephone || existing.telephone;
            existing.updatedAt = new Date();
            await existing.save();
            updatedCount++;
            console.log(`🔄 Apprenant mis à jour: ${email}`);
          } else {
            // Créer un nouvel apprenant dans la table ApprenantCentre
            const nouvelApprenant = new ApprenantCentre({
              nom: nom || "",
              prenom: prenom || "",
              email: email,
              telephone: telephone || "",
              centreId: req.userId,
              centreNom: centreNom,
              statut: "en_attente",
            });
            await nouvelApprenant.save();
            importedCount++;
            console.log(`✅ Nouvel apprenant importé: ${email}`);
          }
        } catch (error) {
          console.error(`❌ Erreur:`, error.message);
        }
      }

      console.log(
        `📊 Import terminé: ${importedCount} nouveaux, ${updatedCount} mis à jour, ${skippedCount} ignorés`,
      );

      res.json({
        success: true,
        message: `${importedCount} nouveaux, ${updatedCount} mis à jour, ${skippedCount} ignorés`,
        count: importedCount,
        updated: updatedCount,
        skipped: skippedCount,
      });
    } catch (error) {
      console.error("❌ Erreur import:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

// GET - Liste des apprenants du centre (depuis ApprenantCentre)
router.get("/apprenants", authMiddleware, async (req, res) => {
  try {
    const apprenants = await ApprenantCentre.find({
      centreId: req.userId,
    }).sort({ createdAt: -1 });

    console.log(`📋 ${apprenants.length} apprenants trouvés`);

    res.json({ success: true, data: apprenants });
  } catch (error) {
    console.error("❌ Erreur:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST - Envoyer des apprenants à l'admin
router.post("/envoyer-apprenants", authMiddleware, async (req, res) => {
  try {
    const { apprenantIds } = req.body;

    // Mettre à jour le statut des apprenants dans ApprenantCentre
    await ApprenantCentre.updateMany(
      { _id: { $in: apprenantIds }, centreId: req.userId },
      {
        $set: {
          statut: "envoye",
          envoyeAdmin: true,
          envoyeAdminAt: new Date(),
        },
      },
    );

    // Récupérer les infos du centre
    const User = mongoose.model("User");
    const centre = await User.findById(req.userId);

    // Créer une demande d'envoi
    const demande = new DemandeEnvoi({
      centreId: req.userId,
      centreNom: centre.nomEtablissement || centre.nom,
      apprenantsIds: apprenantIds,
      apprenantsCount: apprenantIds.length,
      statut: "en_attente",
    });
    await demande.save();

    console.log(`📤 ${apprenantIds.length} apprenants envoyés à l'admin`);

    res.json({
      success: true,
      message: `${apprenantIds.length} apprenants envoyés à l'administrateur`,
      count: apprenantIds.length,
    });
  } catch (error) {
    console.error("❌ Erreur:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Évaluations
router.get("/evaluations", authMiddleware, async (req, res) => {
  res.json({ success: true, data: [] });
});

// GET - Remarques
router.get("/remarques", authMiddleware, async (req, res) => {
  res.json({ success: true, data: [] });
});

// DELETE - Supprimer un apprenant
router.delete("/apprenant/:id", authMiddleware, async (req, res) => {
  try {
    const apprenant = await ApprenantCentre.findOneAndDelete({
      _id: req.params.id,
      centreId: req.userId,
    });

    if (!apprenant) {
      return res
        .status(404)
        .json({ success: false, message: "Apprenant non trouvé" });
    }

    res.json({ success: true, message: "Apprenant supprimé" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
