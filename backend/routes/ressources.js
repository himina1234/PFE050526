// routes/ressources.js
const express = require('express');
const router = express.Router();
const Formation = require('../models/Formation');
const Ressource = require('../models/Ressource');
const auth = require('../middleware/auth');

// DELETE - Supprimer une ressource
router.delete('/formations/:formationId/ressources/:ressourceId', auth, async (req, res) => {
  try {
    const { formationId, ressourceId } = req.params;
    const userId = req.user.userId;
    
    // Vérifier si l'utilisateur est le formateur de la formation
    const formation = await Formation.findById(formationId);
    if (!formation) {
      return res.status(404).json({ success: false, message: "Formation non trouvée" });
    }
    
    if (formation.createur.toString() !== userId) {
      return res.status(403).json({ success: false, message: "Non autorisé" });
    }
    
    // Supprimer la ressource
    const deletedRessource = await Ressource.findOneAndDelete({ 
      _id: ressourceId, 
      formationId: formationId 
    });
    
    if (!deletedRessource) {
      return res.status(404).json({ success: false, message: "Ressource non trouvée" });
    }
    
    // Si c'est une vidéo locale, supprimer le fichier
    if (deletedRessource.type === "video" && deletedRessource.platform === "local" && deletedRessource.filePath) {
      const fs = require('fs');
      const path = require('path');
      const filePath = path.join(__dirname, '..', deletedRessource.filePath);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    
    res.json({ success: true, message: "Ressource supprimée avec succès" });
  } catch (error) {
    console.error("Erreur suppression ressource:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;