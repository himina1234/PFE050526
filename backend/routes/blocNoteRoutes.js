// backend/routes/blocNoteRoutes.js
const express = require("express");
const router = express.Router();
const BlocNote = require("../models/BlocNote");
const jwt = require("jsonwebtoken");

// Middleware d'authentification
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Accès non autorisé. Token manquant.",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "votre_secret_key",
    );
    req.userId = decoded.userId || decoded.id;
    req.userRole = decoded.role;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Token invalide ou expiré",
    });
  }
};

router.use(authMiddleware);

// GET - Récupérer toutes les notes
router.get("/", async (req, res) => {
  try {
    const apprenantId = req.userId;
    const { type, archived, search, formationId } = req.query;

    let query = { apprenantId, archived: archived === "true" };

    if (type && type !== "all") {
      query.type = type;
    }

    if (formationId) {
      query.formationId = formationId;
    }

    if (search) {
      query.$or = [
        { titre: { $regex: search, $options: "i" } },
        { contenu: { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } },
      ];
    }

    const notes = await BlocNote.find(query)
      .sort({ pinned: -1, date: -1 })
      .lean();

    res.json({ success: true, data: notes, count: notes.length });
  } catch (error) {
    console.error("Erreur récupération notes:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Récupérer une note spécifique
router.get("/:id", async (req, res) => {
  try {
    const apprenantId = req.userId;
    const { id } = req.params;

    const note = await BlocNote.findOne({ _id: id, apprenantId });

    if (!note) {
      return res
        .status(404)
        .json({ success: false, message: "Note non trouvée" });
    }

    res.json({ success: true, data: note });
  } catch (error) {
    console.error("Erreur récupération note:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST - Créer une nouvelle note
router.post("/", async (req, res) => {
  try {
    const apprenantId = req.userId;
    const {
      titre,
      contenu,
      type,
      importance,
      date,
      deadline,
      completed,
      pinned,
      tags,
      sousTaches,
      progression,
      formationId,
    } = req.body;

    if (!titre || titre.trim() === "") {
      return res
        .status(400)
        .json({ success: false, message: "Le titre est requis" });
    }

    const note = new BlocNote({
      apprenantId,
      titre: titre.trim(),
      contenu: contenu || "",
      type: type || "todo",
      importance: importance || "moyenne",
      date: date || new Date(),
      deadline: deadline || null,
      completed: completed || false,
      pinned: pinned || false,
      tags: tags || [],
      sousTaches: sousTaches || [],
      progression: progression || 0,
      formationId: formationId || null,
    });

    await note.save();

    res
      .status(201)
      .json({ success: true, data: note, message: "Note créée avec succès" });
  } catch (error) {
    console.error("Erreur création note:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT - Mettre à jour une note
router.put("/:id", async (req, res) => {
  try {
    const apprenantId = req.userId;
    const { id } = req.params;
    const updates = req.body;

    delete updates.apprenantId;

    const note = await BlocNote.findOneAndUpdate(
      { _id: id, apprenantId },
      { ...updates, updatedAt: new Date() },
      { new: true, runValidators: true },
    );

    if (!note) {
      return res
        .status(404)
        .json({ success: false, message: "Note non trouvée" });
    }

    if (updates.sousTaches && note.sousTaches.length > 0) {
      const completedCount = note.sousTaches.filter((t) => t.completed).length;
      note.progression = Math.round(
        (completedCount / note.sousTaches.length) * 100,
      );
      await note.save();
    }

    res.json({
      success: true,
      data: note,
      message: "Note mise à jour avec succès",
    });
  } catch (error) {
    console.error("Erreur mise à jour note:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// PATCH - Basculer le statut complété
router.patch("/:id/toggle-complete", async (req, res) => {
  try {
    const apprenantId = req.userId;
    const { id } = req.params;

    const note = await BlocNote.findOne({ _id: id, apprenantId });

    if (!note) {
      return res
        .status(404)
        .json({ success: false, message: "Note non trouvée" });
    }

    note.completed = !note.completed;
    await note.save();

    res.json({
      success: true,
      data: note,
      message: note.completed
        ? "Note marquée comme complétée"
        : "Note marquée comme non complétée",
    });
  } catch (error) {
    console.error("Erreur toggle complete:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// PATCH - Basculer le statut épinglé
router.patch("/:id/toggle-pin", async (req, res) => {
  try {
    const apprenantId = req.userId;
    const { id } = req.params;

    const note = await BlocNote.findOne({ _id: id, apprenantId });

    if (!note) {
      return res
        .status(404)
        .json({ success: false, message: "Note non trouvée" });
    }

    note.pinned = !note.pinned;
    await note.save();

    res.json({
      success: true,
      data: note,
      message: note.pinned ? "Note épinglée" : "Note désépinglée",
    });
  } catch (error) {
    console.error("Erreur toggle pin:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// PATCH - Ajouter une sous-tâche
router.patch("/:id/add-subtask", async (req, res) => {
  try {
    const apprenantId = req.userId;
    const { id } = req.params;
    const { texte } = req.body;

    if (!texte || texte.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Le texte de la sous-tâche est requis",
      });
    }

    const note = await BlocNote.findOne({ _id: id, apprenantId });

    if (!note) {
      return res
        .status(404)
        .json({ success: false, message: "Note non trouvée" });
    }

    const newSubTask = {
      id: Date.now(),
      texte: texte.trim(),
      completed: false,
    };

    note.sousTaches.push(newSubTask);
    await note.save();

    res.json({ success: true, data: note, message: "Sous-tâche ajoutée" });
  } catch (error) {
    console.error("Erreur ajout sous-tâche:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// PATCH - Basculer une sous-tâche
router.patch("/:id/toggle-subtask/:subtaskId", async (req, res) => {
  try {
    const apprenantId = req.userId;
    const { id, subtaskId } = req.params;

    const note = await BlocNote.findOne({ _id: id, apprenantId });

    if (!note) {
      return res
        .status(404)
        .json({ success: false, message: "Note non trouvée" });
    }

    const subtask = note.sousTaches.find((t) => t.id === parseInt(subtaskId));

    if (!subtask) {
      return res
        .status(404)
        .json({ success: false, message: "Sous-tâche non trouvée" });
    }

    subtask.completed = !subtask.completed;

    const completedCount = note.sousTaches.filter((t) => t.completed).length;
    note.progression = Math.round(
      (completedCount / note.sousTaches.length) * 100,
    );

    await note.save();

    res.json({
      success: true,
      data: note,
      message: subtask.completed
        ? "Sous-tâche complétée"
        : "Sous-tâche non complétée",
    });
  } catch (error) {
    console.error("Erreur toggle subtask:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE - Supprimer une sous-tâche
router.delete("/:id/subtask/:subtaskId", async (req, res) => {
  try {
    const apprenantId = req.userId;
    const { id, subtaskId } = req.params;

    const note = await BlocNote.findOne({ _id: id, apprenantId });

    if (!note) {
      return res
        .status(404)
        .json({ success: false, message: "Note non trouvée" });
    }

    note.sousTaches = note.sousTaches.filter(
      (t) => t.id !== parseInt(subtaskId),
    );

    if (note.sousTaches.length > 0) {
      const completedCount = note.sousTaches.filter((t) => t.completed).length;
      note.progression = Math.round(
        (completedCount / note.sousTaches.length) * 100,
      );
    } else {
      note.progression = 0;
    }

    await note.save();

    res.json({ success: true, data: note, message: "Sous-tâche supprimée" });
  } catch (error) {
    console.error("Erreur suppression subtask:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE - Supprimer une note
router.delete("/:id", async (req, res) => {
  try {
    const apprenantId = req.userId;
    const { id } = req.params;
    const { permanent } = req.query;

    if (permanent === "true") {
      const result = await BlocNote.findOneAndDelete({ _id: id, apprenantId });
      if (!result) {
        return res
          .status(404)
          .json({ success: false, message: "Note non trouvée" });
      }
      res.json({ success: true, message: "Note supprimée définitivement" });
    } else {
      const note = await BlocNote.findOneAndUpdate(
        { _id: id, apprenantId },
        { archived: true },
        { new: true },
      );
      if (!note) {
        return res
          .status(404)
          .json({ success: false, message: "Note non trouvée" });
      }
      res.json({ success: true, message: "Note archivée", data: note });
    }
  } catch (error) {
    console.error("Erreur suppression note:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Statistiques
router.get("/stats/summary", async (req, res) => {
  try {
    const apprenantId = req.userId;

    const stats = await BlocNote.aggregate([
      { $match: { apprenantId, archived: false } },
      {
        $group: {
          _id: "$type",
          count: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ["$completed", true] }, 1, 0] } },
        },
      },
    ]);

    const total = await BlocNote.countDocuments({
      apprenantId,
      archived: false,
    });
    const completed = await BlocNote.countDocuments({
      apprenantId,
      archived: false,
      completed: true,
    });
    const pinned = await BlocNote.countDocuments({
      apprenantId,
      archived: false,
      pinned: true,
    });

    res.json({
      success: true,
      data: {
        total,
        completed,
        pinned,
        progression: total > 0 ? Math.round((completed / total) * 100) : 0,
        byType: stats,
      },
    });
  } catch (error) {
    console.error("Erreur statistiques:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
