// backend/routes/contenuFormation.js - Version complète corrigée
const express = require("express");
const router = express.Router({ mergeParams: true });
const mongoose = require("mongoose");
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ============ CONFIGURATION MULTER POUR UPLOAD VIDÉO ============
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/videos');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `video-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Format non supporté'), false);
  }
};

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: fileFilter
});

// ============ CONFIGURATION MULTER POUR UPLOAD AUDIO ============
const audioStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/audio');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `audio-${uniqueSuffix}.webm`);
  }
});

const audioUpload = multer({ 
  storage: audioStorage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB max
});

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
  audioUrl: { type: String, default: null }, // Message vocal pour l'activité
  tempsTotal: { type: Number, default: 0 },
  tentativeMax: { type: Number, default: 1 },
  scoreMin: { type: Number, default: 0 },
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
  platform: { type: String, default: null },
  embedUrl: { type: String, default: null },
  filePath: { type: String, default: null },
  thumbnail: { type: String, default: null },
  likes: [{ type: String }],
  likesCount: { type: Number, default: 0 },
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

// ============ MODÈLES ============
const Mission = mongoose.model("Mission", missionSchema);
const Activite = mongoose.model("Activite", activiteSchema);
const Ressource = mongoose.model("Ressource", ressourceSchema);
const Soumission = mongoose.model("Soumission", soumissionSchema);
const ActiviteSoumission = mongoose.model("ActiviteSoumission", activiteSoumissionSchema);

// ============ ROUTES UPLOAD ============

// Route upload vidéo
router.post('/:formationId/upload-video', upload.single('video'), async (req, res) => {
  try {
    const { formationId } = req.params;
    const { titre, description, thumbnail } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Aucune vidéo" });
    }
    
    const videoUrl = `${req.protocol}://${req.get('host')}/uploads/videos/${req.file.filename}`;
    
    const videoData = {
      formationId: formationId,
      titre: titre || req.file.originalname,
      description: description || "",
      type: "video",
      platform: "local",
      url: videoUrl,
      embedUrl: videoUrl,
      filePath: `/uploads/videos/${req.file.filename}`,
      thumbnail: thumbnail || "",
      createdAt: new Date()
    };
    
    const nouvelleRessource = new Ressource(videoData);
    await nouvelleRessource.save();
    
    res.status(201).json({ success: true, data: nouvelleRessource });
  } catch (error) {
    console.error("Erreur upload:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Route upload audio
router.post('/upload-audio', audioUpload.single('audio'), async (req, res) => {
  try {
    console.log("📤 Upload audio reçu");
    
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Aucun fichier audio" });
    }
    
    const audioUrl = `${req.protocol}://${req.get('host')}/uploads/audio/${req.file.filename}`;
    
    console.log("✅ Audio uploadé:", audioUrl);
    
    res.json({ 
      success: true, 
      url: audioUrl, 
      duration: req.body.duration || 0,
      message: "Audio uploadé avec succès"
    });
  } catch (error) {
    console.error("❌ Erreur upload audio:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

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
      return res.status(404).json({ success: false, message: "Activité non trouvée" });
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
      return res.status(404).json({ success: false, message: "Activité non trouvée" });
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
      return res.status(404).json({ success: false, message: "Activité non trouvée" });
    res.json({ success: true, message: "Activité supprimée" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ ROUTES EXERCICES ============

router.post("/:formationId/activites/:activiteId/exercices", async (req, res) => {
  try {
    const activite = await Activite.findOne({
      _id: req.params.activiteId,
      formationId: req.params.formationId,
    });
    if (!activite)
      return res.status(404).json({ success: false, message: "Activité non trouvée" });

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
});

router.put("/:formationId/activites/:activiteId/exercices/:exerciceId", async (req, res) => {
  try {
    const activite = await Activite.findOne({
      _id: req.params.activiteId,
      formationId: req.params.formationId,
    });
    if (!activite)
      return res.status(404).json({ success: false, message: "Activité non trouvée" });

    const exerciceIndex = activite.exercices.findIndex(
      (e) => e._id.toString() === req.params.exerciceId,
    );
    if (exerciceIndex === -1)
      return res.status(404).json({ success: false, message: "Exercice non trouvé" });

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
});

router.delete("/:formationId/activites/:activiteId/exercices/:exerciceId", async (req, res) => {
  try {
    const activite = await Activite.findOne({
      _id: req.params.activiteId,
      formationId: req.params.formationId,
    });
    if (!activite)
      return res.status(404).json({ success: false, message: "Activité non trouvée" });

    activite.exercices = activite.exercices.filter(
      (e) => e._id.toString() !== req.params.exerciceId,
    );
    activite.updatedAt = new Date();
    await activite.save();

    res.json({ success: true, message: "Exercice supprimé" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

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

router.delete("/:formationId/ressources/:ressourceId", async (req, res) => {
  try {
    const { formationId, ressourceId } = req.params;
    
    const ressource = await Ressource.findOne({
      _id: ressourceId,
      formationId: formationId
    });
    
    if (!ressource) {
      return res.status(404).json({ success: false, message: "Ressource non trouvée" });
    }
    
    if (ressource.type === "video" && ressource.platform === "local" && ressource.filePath) {
      const filePath = path.join(__dirname, '..', ressource.filePath);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    
    await Ressource.findByIdAndDelete(ressourceId);
    
    res.json({ success: true, message: "Ressource supprimée avec succès" });
  } catch (error) {
    console.error("Erreur suppression:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ ROUTES LIKES ============

router.get("/:formationId/ressources/:ressourceId/like-status", async (req, res) => {
  try {
    const { formationId, ressourceId } = req.params;
    const userId = req.query.userId;
    
    if (!userId) {
      return res.json({ success: true, liked: false, likesCount: 0 });
    }
    
    const ressource = await Ressource.findOne({
      _id: ressourceId,
      formationId: formationId
    });
    
    if (!ressource) {
      return res.status(404).json({ success: false, message: "Ressource non trouvée" });
    }
    
    const hasLiked = ressource.likes && ressource.likes.includes(userId);
    const likesCount = ressource.likesCount || (ressource.likes ? ressource.likes.length : 0);
    
    res.json({ success: true, liked: hasLiked, likesCount: likesCount });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/:formationId/ressources/:ressourceId/like", async (req, res) => {
  try {
    const { formationId, ressourceId } = req.params;
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ success: false, message: "userId requis" });
    }
    
    const ressource = await Ressource.findOne({
      _id: ressourceId,
      formationId: formationId
    });
    
    if (!ressource) {
      return res.status(404).json({ success: false, message: "Ressource non trouvée" });
    }
    
    if (!ressource.likes) {
      ressource.likes = [];
    }
    
    const hasLiked = ressource.likes.includes(userId);
    
    if (hasLiked) {
      ressource.likes = ressource.likes.filter(id => id !== userId);
      ressource.likesCount = ressource.likes.length;
      await ressource.save();
      res.json({ success: true, liked: false, likesCount: ressource.likesCount });
    } else {
      ressource.likes.push(userId);
      ressource.likesCount = ressource.likes.length;
      await ressource.save();
      res.json({ success: true, liked: true, likesCount: ressource.likesCount });
    }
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

// ============ ROUTES SOUMISSIONS ============

router.post("/soumettre", async (req, res) => {
  try {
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
    res.status(201).json({ success: true, data: soumission });
  } catch (error) {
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

// ============ ROUTES SOUMISSIONS D'ACTIVITÉS ============

router.post("/soumettre-activite", async (req, res) => {
  try {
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
    res.status(201).json({ success: true, data: soumission });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.post("/:formationId/soumettre-activite", async (req, res) => {
  try {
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
    res.status(201).json({ success: true, data: soumission });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.get("/:formationId/soumissions-activites", async (req, res) => {
  try {
    const soumissions = await ActiviteSoumission.find({
      formationId: req.params.formationId,
    }).sort({ soumisLe: -1 });
    res.json({ success: true, data: soumissions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/:formationId/soumissions-activites/apprenant/:apprenantId", async (req, res) => {
  try {
    const soumissions = await ActiviteSoumission.find({
      formationId: req.params.formationId,
      apprenantId: req.params.apprenantId,
    }).sort({ soumisLe: -1 });
    res.json({ success: true, data: soumissions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/soumission-activite/:soumissionId", async (req, res) => {
  try {
    const soumission = await ActiviteSoumission.findById(req.params.soumissionId);
    if (!soumission) {
      return res.status(404).json({ success: false, message: "Soumission non trouvée" });
    }
    res.json({ success: true, data: soumission });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put("/:formationId/soumettre-activite/:soumissionId/corriger", async (req, res) => {
  try {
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
      return res.status(404).json({ success: false, message: "Soumission non trouvée" });
    }

    res.json({ success: true, data: soumission });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});
// Dans backend/routes/contenuFormation.js
router.get("/:formationId/activites", async (req, res) => {
  try {
    const activites = await Activite.find({
      formationId: req.params.formationId,
    }).sort({ ordre: 1 });
    
    // Vérifiez que audioUrl est présent
    console.log("Activités chargées avec audioUrl:", activites.map(a => ({ titre: a.titre, audioUrl: a.audioUrl })));
    
    res.json({ success: true, data: activites });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
// Dans backend/routes/contenuFormation.js
const documentStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/documents');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const originalName = file.originalname.replace(/\s/g, '_');
    cb(null, `${uniqueSuffix}-${originalName}`);
  }
});

const documentUpload = multer({ 
  storage: documentStorage,
  limits: { fileSize: 20 * 1024 * 1024 } // 20MB max
});

router.post('/:formationId/upload-document', documentUpload.single('document'), async (req, res) => {
  try {
    const { formationId } = req.params;
    const { titre, description } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Aucun document" });
    }
    
    const documentUrl = `${req.protocol}://${req.get('host')}/uploads/documents/${req.file.filename}`;
    
    const documentData = {
      formationId: formationId,
      titre: titre || req.file.originalname,
      description: description || "",
      type: "document",
      url: documentUrl,
      filePath: `/uploads/documents/${req.file.filename}`,
      createdAt: new Date()
    };
    
    const nouvelleRessource = new Ressource(documentData);
    await nouvelleRessource.save();
    
    res.status(201).json({ success: true, data: nouvelleRessource });
  } catch (error) {
    console.error("Erreur upload document:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;