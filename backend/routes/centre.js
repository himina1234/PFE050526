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

          if (role !== "Apprenant" && role !== "apprenant") {
            skippedCount++;
            continue;
          }

          if (!email) {
            continue;
          }

          const existing = await ApprenantCentre.findOne({ email });

          if (existing) {
            existing.nom = nom || existing.nom;
            existing.prenom = prenom || existing.prenom;
            existing.telephone = telephone || existing.telephone;
            existing.updatedAt = new Date();
            await existing.save();
            updatedCount++;
            console.log(`🔄 Apprenant mis à jour: ${email}`);
          } else {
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

// GET - Liste des apprenants du centre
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

// POST - Envoyer des apprenants à l'admin (sélection multiple)
router.post("/envoyer-apprenants", authMiddleware, async (req, res) => {
  try {
    const { apprenantIds } = req.body;

    const updateResult = await ApprenantCentre.updateMany(
      { _id: { $in: apprenantIds }, centreId: req.userId },
      {
        $set: {
          statut: "envoye",
          envoyeAdmin: true,
          envoyeAdminAt: new Date(),
        },
      },
    );

    console.log(
      `📝 ${updateResult.modifiedCount} apprenants mis à jour (statut: envoye)`,
    );

    const User = mongoose.model("User");
    const centre = await User.findById(req.userId);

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

// POST - Envoyer un fichier complet à l'admin (CORRIGÉ)
router.post("/envoyer-fichier-admin", authMiddleware, async (req, res) => {
  try {
    const { fichierNom, apprenants, centreNom } = req.body;

    if (!apprenants || apprenants.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Aucun apprenant à envoyer",
      });
    }

    const User = mongoose.model("User");
    const centre = await User.findById(req.userId);
    const centreNomValue =
      centre.nomEtablissement || centre.nom || centreNom || "Centre";

    const apprenantsIds = [];
    let importedCount = 0;

    // 1. Importer ou mettre à jour les apprenants et changer leur statut
    for (const row of apprenants) {
      try {
        const email = row.email || row.Email;
        const nom = row.nom || row.Nom;
        const prenom = row.prenom || row.Prénom;
        const telephone = row.telephone || row.Téléphone;

        if (!email) continue;

        let existing = await ApprenantCentre.findOne({ email });

        if (existing) {
          // Mettre à jour et changer le statut
          existing.nom = nom || existing.nom;
          existing.prenom = prenom || existing.prenom;
          existing.telephone = telephone || existing.telephone;
          existing.statut = "envoye";
          existing.envoyeAdmin = true;
          existing.envoyeAdminAt = new Date();
          existing.updatedAt = new Date();
          await existing.save();
          apprenantsIds.push(existing._id);
          importedCount++;
          console.log(`🔄 Apprenant mis à jour et envoyé: ${email}`);
        } else {
          // Créer avec statut "envoye"
          const nouvelApprenant = new ApprenantCentre({
            nom: nom || "",
            prenom: prenom || "",
            email: email,
            telephone: telephone || "",
            centreId: req.userId,
            centreNom: centreNomValue,
            statut: "envoye",
            envoyeAdmin: true,
            envoyeAdminAt: new Date(),
          });
          await nouvelApprenant.save();
          apprenantsIds.push(nouvelApprenant._id);
          importedCount++;
          console.log(`✅ Nouvel apprenant créé et envoyé: ${email}`);
        }
      } catch (error) {
        console.error(`❌ Erreur traitement ligne:`, error.message);
      }
    }

    // 2. Créer une demande d'envoi
    const demande = new DemandeEnvoi({
      centreId: req.userId,
      centreNom: centreNomValue,
      apprenantsIds: apprenantsIds,
      apprenantsCount: importedCount,
      statut: "en_attente",
      fichierNom: fichierNom,
      apprenantsData: apprenants,
    });

    await demande.save();

    console.log(
      `📤 Fichier "${fichierNom}" - ${importedCount} apprenants envoyés à l'admin (statut: envoye)`,
    );

    res.json({
      success: true,
      message: `${importedCount} apprenants du fichier "${fichierNom}" envoyés à l'administrateur`,
      count: importedCount,
    });
  } catch (error) {
    console.error("❌ Erreur envoi fichier:", error);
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

// GET - Récupérer les demandes d'envoi du centre
router.get("/demandes", authMiddleware, async (req, res) => {
  try {
    const demandes = await DemandeEnvoi.find({
      centreId: req.userId,
    }).sort({ createdAt: -1 });

    console.log(`📋 ${demandes.length} demandes trouvées pour le centre`);
    res.json({ success: true, data: demandes });
  } catch (error) {
    console.error("❌ Erreur récupération demandes:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
