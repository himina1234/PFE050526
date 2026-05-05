// backend/routes/users.js
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// ============ SCHÉMA USER ============
// Si vous avez déjà un modèle User dans un fichier séparé, importez-le :
// const User = require("../models/User");
// Sinon, voici le schéma complet :

const userSchema = new mongoose.Schema({
  nom:      { type: String, required: true },
  prenom:   { type: String, required: true },
  email:    { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ["apprenant", "formateur", "admin"],
    default: "apprenant",
  },
  photo:    { type: String, default: null },
  niveau:   { type: String, default: null },        // ex: "Débutant", "Avancé"
  telephone:{ type: String, default: null },
  adresse:  { type: String, default: null },
  bio:      { type: String, default: null },
  actif:    { type: Boolean, default: true },
  createdAt:{ type: Date, default: Date.now },
  updatedAt:{ type: Date, default: Date.now },
});

// Évite de re-déclarer le modèle si déjà chargé (hot reload Node)
const User = mongoose.models.User || mongoose.model("User", userSchema);

// ============ MIDDLEWARE AUTH (simple) ============
// Si vous avez déjà un middleware auth, remplacez par : const auth = require("../middleware/auth");
const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ success: false, message: "Token manquant" });
  try {
    const jwt = require("jsonwebtoken");
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret");
    req.userId = decoded.id || decoded._id;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Token invalide" });
  }
};

// ============ ROUTES ============

// GET /api/users/:id — Récupérer un utilisateur par son ID
// Utilisé par ApprenantFormationContenu pour charger les infos complètes de l'apprenant
router.get("/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "ID invalide" });
    }

    const user = await User.findById(id).select("-password"); // Ne jamais renvoyer le mot de passe
    if (!user) {
      return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });
    }

    res.json({ success: true, data: user });
  } catch (error) {
    console.error("Erreur GET /users/:id :", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/users — Lister tous les utilisateurs (admin seulement)
router.get("/", auth, async (req, res) => {
  try {
    const { role, search } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { nom: { $regex: search, $options: "i" } },
        { prenom: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }
    const users = await User.find(filter).select("-password").sort({ createdAt: -1 });
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/users/:id — Mettre à jour le profil d'un utilisateur
router.put("/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "ID invalide" });
    }

    // Ne pas autoriser la modification du mot de passe ici (route dédiée)
    const { password, ...updateData } = req.body;
    updateData.updatedAt = new Date();

    const user = await User.findByIdAndUpdate(id, updateData, { new: true }).select("-password");
    if (!user) return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });

    res.json({ success: true, data: user });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// PUT /api/users/:id/password — Changer le mot de passe
router.put("/:id/password", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { ancienPassword, nouveauPassword } = req.body;

    if (!ancienPassword || !nouveauPassword) {
      return res.status(400).json({ success: false, message: "Les deux mots de passe sont requis" });
    }

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });

    const isMatch = await bcrypt.compare(ancienPassword, user.password);
    if (!isMatch) return res.status(400).json({ success: false, message: "Ancien mot de passe incorrect" });

    user.password = await bcrypt.hash(nouveauPassword, 10);
    user.updatedAt = new Date();
    await user.save();

    res.json({ success: true, message: "Mot de passe mis à jour avec succès" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE /api/users/:id — Supprimer un utilisateur (admin)
router.delete("/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "ID invalide" });
    }
    const user = await User.findByIdAndDelete(id);
    if (!user) return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });
    res.json({ success: true, message: "Utilisateur supprimé" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;