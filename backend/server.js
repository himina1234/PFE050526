// backend/server.js - Version corrigée avec support Centre de Formation
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const XLSX = require("xlsx");
const nodemailer = require("nodemailer");
const path = require("path");
const fs = require("fs");

dotenv.config();

const app = express();

// ============ ROUTES ============
const affectationsRoutes = require("./routes/affectations");
const serviceRoutes = require("./routes/services");
const cahierSuiviRoutes = require("./routes/cahierSuiviRoutes");
const blocNoteRoutes = require("./routes/blocNoteRoutes");
const centreRoutes = require("./routes/centre");
const contenuFormationRoutes = require("./routes/contenuFormation");

// ============ MIDDLEWARES ============
app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://localhost:3001",
      "http://localhost:5173",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
// Importer les routes
const contenuRoutes = require('./routes/contenuFormation');
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
// Monter les routes - DOIT ÊTRE AVANT app.listen()
app.use('/api/contenu', contenuRoutes);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
// ============ SERVICE EMAIL ============
class EmailService {
  constructor() {
    this.transporter = null;
    this.initTransporter();
  }

  initTransporter() {
    try {
      if (
        process.env.SMTP_USER &&
        process.env.SMTP_PASS &&
        process.env.SMTP_USER !== ""
      ) {
        this.transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST || "smtp.gmail.com",
          port: parseInt(process.env.SMTP_PORT) || 587,
          secure: process.env.SMTP_SECURE === "true",
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
          tls: { rejectUnauthorized: false },
          connectionTimeout: 30000,
          socketTimeout: 30000,
        });
        console.log("✅ Service email initialisé avec SMTP (mode RÉEL)");
      } else {
        console.log("⚠️ SMTP non configuré - Mode SIMULATION activé");
        this.transporter = null;
      }
    } catch (error) {
      console.error("❌ Erreur initialisation SMTP:", error.message);
      this.transporter = null;
    }
  }

  async sendEmail(to, subject, html) {
    if (!this.transporter) {
      console.log(`\n📧 [SIMULATION] Email à: ${to}`);
      console.log(`   Sujet: ${subject}`);
      return { success: true, simulated: true };
    }

    try {
      console.log(`📧 Envoi email réel à ${to}...`);
      const info = await this.transporter.sendMail({
        from:
          process.env.EMAIL_FROM ||
          '"Plateforme Formation" <noreply@plateforme-formation.dz>',
        to,
        subject,
        html,
      });
      console.log(`✅ Email envoyé à ${to}`);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error(`❌ Erreur envoi email à ${to}:`, error.message);
      return { success: false, error: error.message };
    }
  }

  async sendWelcomeValidationEmail(user, temporaryPassword) {
    const validationLink = `${process.env.FRONTEND_URL || "http://localhost:3000"}/validate-account?email=${encodeURIComponent(user.email)}&token=${user.validationToken}`;

    const displayName =
      user.role === "centre"
        ? user.nomEtablissement
        : `${user.prenom} ${user.nom}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head><meta charset="UTF-8"><title>Bienvenue</title></head>
      <body style="font-family: Arial, sans-serif; text-align: center; padding: 40px;">
        <div style="max-width: 500px; margin: auto; background: white; border-radius: 20px; padding: 30px; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 15px;">
            <h2>Bienvenue ${displayName} !</h2>
          </div>
          <div style="padding: 20px;">
            <p><strong>📧 Email:</strong> ${user.email}</p>
            <p><strong>🆔 Matricule:</strong> ${user.matricule}</p>
            <p><strong>🔑 Mot de passe temporaire:</strong></p>
            <div style="background: #2d3748; color: #68d391; font-size: 20px; padding: 10px; border-radius: 8px;">${temporaryPassword}</div>
            <a href="${validationLink}" style="display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; margin-top: 20px;">✅ Valider mon compte</a>
          </div>
        </div>
      </body>
      </html>
    `;
    return await this.sendEmail(
      user.email,
      "🎉 Bienvenue sur la Plateforme de Formation",
      html,
    );
  }

  async sendAccountActivatedEmail(user) {
    const displayName =
      user.role === "centre"
        ? user.nomEtablissement
        : `${user.prenom} ${user.nom}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head><meta charset="UTF-8"><title>Compte activé</title></head>
      <body style="font-family: Arial, sans-serif; text-align: center; padding: 40px;">
        <div style="max-width: 500px; margin: auto; background: white; border-radius: 20px; padding: 30px; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
          <div style="background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 20px; border-radius: 15px;">
            <h2>✅ Compte activé !</h2>
          </div>
          <div style="padding: 20px;">
            <p>Bonjour <strong>${displayName}</strong>,</p>
            <p>Votre compte a été activé par l'administrateur.</p>
            <p><strong>📧 Email:</strong> ${user.email}</p>
            <p><strong>🆔 Matricule:</strong> ${user.matricule}</p>
            <a href="${process.env.FRONTEND_URL}/login" style="display: inline-block; background: #28a745; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; margin-top: 20px;">🔐 Se connecter</a>
          </div>
        </div>
      </body>
      </html>
    `;
    return await this.sendEmail(
      user.email,
      "✅ Votre compte a été activé !",
      html,
    );
  }
}

const emailService = new EmailService();

// Dossier uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  fs.mkdirSync(path.join(uploadDir, "avatars"), { recursive: true });
}

// ============ MODÈLE USER AVEC SUPPORT CENTRE ============
const userSchema = new mongoose.Schema({
  nom: { type: String, default: "" },
  prenom: { type: String, default: "" },
  nomEtablissement: { type: String, default: "" }, // Pour les centres
  matricule: { type: String, unique: true, sparse: true },
  email: { type: String, required: true, unique: true },
  telephone: { type: String, default: "" },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ["admin", "apprenant", "formateur", "centre"],
    default: "apprenant",
  },
  formateurType: {
    type: String,
    enum: ["formateur", "enseignant", null],
    default: null,
  },
  isActive: { type: Boolean, default: false },
  isEmailValidated: { type: Boolean, default: false },
  validationToken: { type: String, default: null },
  status: { type: String, default: "pending" },
  avatar: { type: String, default: null },
  dateNaissance: { type: Date, default: null },
  sexe: { type: String, default: null },
  adresse: { type: String, default: "" },
  lastLogin: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

userSchema.pre("save", async function (next) {
  if (!this.matricule) {
    let prefix = "APP";
    if (this.role === "admin") prefix = "ADM";
    else if (this.role === "formateur") prefix = "FRM";
    else if (this.role === "centre") prefix = "CTR";

    const year = new Date().getFullYear();

    // Trouver le PLUS GRAND numéro existant pour ce préfixe et cette année
    const users = await mongoose
      .model("User")
      .find({ matricule: { $regex: `^${prefix}${year}` } })
      .sort({ matricule: -1 });

    let maxNumber = 0;
    for (const user of users) {
      if (user.matricule) {
        const num = parseInt(user.matricule.slice(-4));
        if (num > maxNumber) maxNumber = num;
      }
    }

    // Le prochain numéro est maxNumber + 1
    const nextNumber = maxNumber + 1;
    this.matricule = `${prefix}${year}${String(nextNumber).padStart(4, "0")}`;

    console.log(
      `📝 Matricule généré pour ${this.role}: ${this.matricule} (max existant: ${maxNumber})`,
    );
  }
  next();
});
app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://localhost:3001",
      "http://localhost:5173",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
const User = mongoose.model("User", userSchema);

// ============ AUTRES MODÈLES ============
const ChatHistory = mongoose.model(
  "ChatHistory",
  new mongoose.Schema({
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    messages: [{ role: String, content: String, timestamp: Date }],
    createdAt: { type: Date, default: Date.now },
  }),
);

const Formation = mongoose.model(
  "Formation",
  new mongoose.Schema({
    titre: { type: String, required: true },
    description: { type: String, default: "" },
    domaine: { type: String, default: "" },
    duree: { type: String, default: "" },
    prix: { type: String, default: "Gratuit" },
    niveau: { type: String, default: "debutant" },
    prerequis: { type: String, default: "" },
    objectifs: { type: String, default: "" },
    contenu: { type: String, default: "" },
    tags: { type: String, default: "" },
    placesDisponibles: { type: Number, default: 50 },
    formateur: { type: String, default: "" },
    dateDebut: { type: Date, default: null },
    dateFin: { type: Date, default: null },
    horaire: { type: String, default: "" },
    image: { type: String, default: "" },
    certificat: { type: Boolean, default: false },
    statut: { type: String, default: "actif" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  }),
);

const Inscription = mongoose.model(
  "Inscription",
  new mongoose.Schema(
    {
      apprenantId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      formationId: { type: mongoose.Schema.Types.ObjectId, ref: "Formation" },
      formationTitre: String,
      formationDomaine: String,
      statut: {
        type: String,
        enum: ["en_attente", "confirmee", "refusee"],
        default: "en_attente",
      },
    },
    { timestamps: true },
  ),
);

const Notification = mongoose.model(
  "Notification",
  new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    type: String,
    title: String,
    message: String,
    data: Object,
    read: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  }),
);

// ============ MIDDLEWARES ============
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token)
    return res.status(401).json({ success: false, message: "Token manquant" });
  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "secret_key_2026",
    );
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    req.userFormateurType = decoded.formateurType;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Token invalide" });
  }
};

const adminMiddleware = (req, res, next) => {
  if (req.userRole !== "admin")
    return res.status(403).json({ success: false, message: "Admin requis" });
  next();
};

const upload = multer({ storage: multer.memoryStorage() });
const uploadAvatar = multer({ dest: "uploads/avatars/" });

// ============ CONNEXION MONGODB ============
mongoose
  .connect(
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/gestion_utilisateurs",
  )
  .then(() => {
    console.log("✅ MongoDB connecté");
    fixAdminEmail();
  })
  .catch((err) => console.error("❌ MongoDB error:", err.message));

const fixAdminEmail = async () => {
  try {
    const admin = await User.findOne({ role: "admin" });
    if (admin && admin.email === "admin@algerieposte.dz") {
      admin.email = "mounaxnadjat@gmail.com";
      await admin.save();
      console.log("✅ Email administrateur corrigé automatiquement");
    }
  } catch (error) {
    console.error("❌ Erreur correction email admin:", error.message);
  }
};
// Dans server.js, après app.use(cors())
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
// ou
app.use('/uploads/audio', express.static(path.join(__dirname, 'uploads/audio')));
// ============ ROUTES DE TEST ============
app.get("/", (req, res) => res.json({ status: "online" }));
app.get("/api/test", (req, res) => res.json({ message: "API OK" }));

// ============ ROUTES D'AUTHENTIFICATION ============
app.post("/api/auth/setup-admin", async (req, res) => {
  try {
    const adminExists = await User.findOne({ role: "admin" });
    if (adminExists)
      return res.json({
        success: true,
        message: "Admin existe",
        credentials: { matricule: adminExists.matricule, password: "admin123" },
      });

    const hashedPassword = await bcrypt.hash("admin123", 10);
    const admin = new User({
      nom: "Administrateur",
      prenom: "Super",
      email: "mounaxnadjat@gmail.com",
      telephone: "021000000",
      password: hashedPassword,
      role: "admin",
      isActive: true,
      isEmailValidated: true,
      status: "active",
    });
    await admin.save();
    res.json({
      success: true,
      message: "✅ Admin créé",
      credentials: { matricule: admin.matricule, password: "admin123" },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { matricule, password } = req.body;
    console.log("🔐 Tentative:", matricule);

    const user = await User.findOne({ matricule });
    if (!user)
      return res.status(401).json({
        success: false,
        message: "Matricule ou mot de passe incorrect",
      });
    if (!user.isEmailValidated)
      return res.status(403).json({
        success: false,
        message: "❌ Veuillez valider votre email",
        code: "EMAIL_NOT_VALIDATED",
      });
    if (!user.isActive)
      return res.status(403).json({
        success: false,
        message: "⏳ Compte en attente d'activation",
        code: "PENDING_APPROVAL",
      });

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid)
      return res.status(401).json({
        success: false,
        message: "Matricule ou mot de passe incorrect",
      });

    const token = jwt.sign(
      { userId: user._id, role: user.role, formateurType: user.formateurType },
      process.env.JWT_SECRET || "secret_key_2026",
      { expiresIn: "7d" },
    );
    user.lastLogin = new Date();
    await user.save();

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        nom: user.nom,
        prenom: user.prenom,
        nomEtablissement: user.nomEtablissement,
        matricule: user.matricule,
        email: user.email,
        role: user.role,
        formateurType: user.formateurType,
        isActive: user.isActive,
        isEmailValidated: user.isEmailValidated,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ ROUTE DE VALIDATION D'EMAIL ============
app.get("/api/auth/validate-account", async (req, res) => {
  try {
    const { email, token } = req.query;

    console.log(`🔍 Tentative validation: ${email}`);

    if (!email || !token) {
      return res.redirect(
        `${process.env.FRONTEND_URL}/validate-account?error=invalid_link`,
      );
    }

    try {
      jwt.verify(token, process.env.JWT_SECRET || "secret_key_2026");
    } catch (err) {
      return res.redirect(
        `${process.env.FRONTEND_URL}/validate-account?error=expired_link`,
      );
    }

    const user = await User.findOne({ email, validationToken: token });
    if (!user) {
      return res.redirect(
        `${process.env.FRONTEND_URL}/validate-account?error=user_not_found`,
      );
    }

    if (user.isEmailValidated) {
      return res.redirect(
        `${process.env.FRONTEND_URL}/validate-account?error=already_validated`,
      );
    }

    user.isEmailValidated = true;
    user.status = "pending_approval";
    user.validationToken = null;
    await user.save();

    console.log(`✅ Email validé: ${user.email}`);

    // Notifier les admins
    const admins = await User.find({ role: "admin" });
    for (const admin of admins) {
      await emailService.sendEmail(
        admin.email,
        `🔔 ${user.prenom || user.nomEtablissement} a validé son email`,
        `
        <h2>Nouvel utilisateur à activer</h2>
        <p><strong>${user.prenom} ${user.nom}${user.nomEtablissement ? " (" + user.nomEtablissement + ")" : ""}</strong></p>
        <p>Matricule: ${user.matricule}</p>
        <p>Email: ${user.email}</p>
        <p>Rôle: ${user.role === "centre" ? "Centre de Formation" : user.role}</p>
        <a href="${process.env.FRONTEND_URL}/users">Activer maintenant</a>
      `,
      );
    }

    res.redirect(
      `${process.env.FRONTEND_URL}/validate-account?success=true&email=${encodeURIComponent(user.email)}&matricule=${user.matricule}`,
    );
  } catch (error) {
    console.error("❌ Erreur validation:", error);
    res.redirect(
      `${process.env.FRONTEND_URL}/validate-account?error=server_error`,
    );
  }
});

// ============ ADMIN ACTIVE UN COMPTE ============
app.put(
  "/api/admin/activate-user/:userId",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const { userId } = req.params;
      const user = await User.findById(userId);
      if (!user)
        return res
          .status(404)
          .json({ success: false, message: "Utilisateur non trouvé" });
      if (!user.isEmailValidated)
        return res
          .status(400)
          .json({ success: false, message: "Email non validé" });
      if (user.isActive)
        return res.status(400).json({ success: false, message: "Déjà activé" });

      user.isActive = true;
      user.status = "active";
      await user.save();

      await emailService.sendAccountActivatedEmail(user);

      res.json({ success: true, message: "Compte activé avec succès" });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
);
// Servir les fichiers statiques
app.use('/uploads/videos', express.static(path.join(__dirname, 'uploads/videos')));
app.use('/uploads/thumbnails', express.static(path.join(__dirname, 'uploads/thumbnails')));
app.use('/uploads/audio', express.static(path.join(__dirname, 'uploads/audio'))); // AJOUTER CETTE LIGNE
// ============ ROUTES UTILISATEURS ============
app.get("/api/users", authMiddleware, adminMiddleware, async (req, res) => {
  const users = await User.find({}).select("-password").sort({ createdAt: -1 });
  res.json({ success: true, data: users, total: users.length });
});

app.put(
  "/api/users/:userId/status",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    const { status } = req.body;
    const isActive = status === "actif" || status === "active";
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      {
        isActive,
        status: isActive ? "active" : "inactive",
        updatedAt: new Date(),
      },
      { new: true },
    ).select("-password");
    res.json({
      success: true,
      message: `Compte ${isActive ? "activé" : "désactivé"}`,
      data: { id: user._id, isActive: user.isActive },
    });
  },
);

app.put(
  "/api/users/:userId/reset-password",
  authMiddleware,
  async (req, res) => {
    const { newPassword } = req.body;
    const user = await User.findById(req.params.userId);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "Utilisateur non trouvé" });
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ success: true, message: "Mot de passe réinitialisé" });
  },
);

app.delete(
  "/api/users/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Utilisateur supprimé" });
  },
);

// ============ ROUTES D'IMPORT BATCH (AVEC SUPPORT CENTRE) ============
app.post(
  "/api/users/import-batch",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    const { users } = req.body;
    const created = [],
      errors = [];

    for (const u of users) {
      try {
        if (await User.findOne({ email: u.email })) {
          errors.push({ email: u.email, error: "Déjà existant" });
          continue;
        }

        const password =
          Math.random().toString(36).slice(-8) +
          Math.floor(Math.random() * 1000);
        const token = jwt.sign(
          { email: u.email },
          process.env.JWT_SECRET || "secret_key_2026",
          { expiresIn: "7d" },
        );

        let userData = {
          ...u,
          password: await bcrypt.hash(password, 10),
          validationToken: token,
        };

        // Pour les centres, pas de nom/prénom
        if (u.role === "centre") {
          userData.nom = "";
          userData.prenom = "";
        }

        const newUser = new User(userData);
        await newUser.save();
        await emailService.sendWelcomeValidationEmail(newUser, password);
        created.push({
          email: u.email,
          matricule: newUser.matricule,
          temporaryPassword: password,
        });
      } catch (err) {
        errors.push({ email: u.email, error: err.message });
      }
    }
    res.json({
      success: true,
      message: `${created.length} créé(s), ${errors.length} erreur(s)`,
      data: { created, errors },
    });
  },
);

// ============ ROUTES PROFIL UTILISATEUR ============
app.get("/api/users/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "Utilisateur non trouvé" });
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put("/api/users/profile", authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;
    const updateData = req.body;

    const allowedFields = [
      "prenom",
      "nom",
      "nomEtablissement",
      "telephone",
      "adresse",
      "dateNaissance",
      "sexe",
      "avatar",
    ];
    const cleanData = {};

    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        cleanData[field] = updateData[field];
      }
    }

    cleanData.updatedAt = new Date();

    const user = await User.findByIdAndUpdate(userId, cleanData, {
      new: true,
      runValidators: true,
    }).select("-password");

    res.json({
      success: true,
      message: "Profil mis à jour avec succès",
      data: user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put("/api/users/change-password", authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message:
          "Veuillez fournir votre mot de passe actuel et le nouveau mot de passe",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Le nouveau mot de passe doit contenir au moins 6 caractères",
      });
    }

    const user = await User.findById(req.userId);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "Utilisateur non trouvé" });

    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid)
      return res
        .status(401)
        .json({ success: false, message: "Mot de passe actuel incorrect" });

    user.password = await bcrypt.hash(newPassword, 10);
    user.updatedAt = new Date();
    await user.save();

    res.json({ success: true, message: "Mot de passe modifié avec succès" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ ROUTES FORMATIONS ============
app.get("/api/formations", async (req, res) => {
  try {
    const formations = await Formation.find().sort({ createdAt: -1 });
    res.json({ success: true, data: formations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get("/api/formations/:id", async (req, res) => {
  try {
    const formation = await Formation.findById(req.params.id);
    if (!formation)
      return res
        .status(404)
        .json({ success: false, message: "Formation non trouvée" });
    res.json({ success: true, data: formation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post("/api/formations", authMiddleware, async (req, res) => {
  try {
    const data = req.body;

    const cleanString = (value) => {
      if (!value) return "";
      if (Array.isArray(value)) return value.join(", ");
      return String(value);
    };

    const formation = new Formation({
      titre: cleanString(data.titre),
      description: cleanString(data.description),
      domaine: cleanString(data.domaine || data.categorie),
      duree: cleanString(data.duree),
      prix: cleanString(data.prix) || "Gratuit",
      niveau: cleanString(data.niveau) || "debutant",
      prerequis: cleanString(data.prerequis),
      objectifs: cleanString(data.objectifs),
      contenu: cleanString(data.contenu),
      tags: cleanString(data.tags),
      placesDisponibles: parseInt(data.placesDisponibles) || 50,
      formateur: cleanString(data.formateur),
      dateDebut: data.dateDebut ? new Date(data.dateDebut) : null,
      dateFin: data.dateFin ? new Date(data.dateFin) : null,
      horaire: cleanString(data.horaire),
      image: cleanString(data.image),
      certificat: data.certificat === true || data.certificat === "true",
      statut: cleanString(data.statut) || "actif",
      createdBy: req.userId,
    });

    await formation.save();
    res.json({
      success: true,
      message: "Formation créée avec succès",
      data: formation,
    });
  } catch (error) {
    console.error("❌ Erreur création formation:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put("/api/formations/:id", authMiddleware, async (req, res) => {
  try {
    const updateData = { ...req.body, updatedAt: new Date() };
    const formation = await Formation.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true },
    );
    if (!formation)
      return res
        .status(404)
        .json({ success: false, message: "Formation non trouvée" });
    res.json({
      success: true,
      message: "Formation mise à jour",
      data: formation,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete("/api/formations/:id", authMiddleware, async (req, res) => {
  try {
    const formation = await Formation.findByIdAndDelete(req.params.id);
    if (!formation)
      return res
        .status(404)
        .json({ success: false, message: "Formation non trouvée" });
    res.json({ success: true, message: "Formation supprimée" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ ROUTES CAHIER SUIVI ============
app.use("/api/cahier-suivi", authMiddleware, cahierSuiviRoutes);

// ============ ROUTES NOTIFICATIONS ============
app.get("/api/notifications", authMiddleware, async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(50);
    const unreadCount = await Notification.countDocuments({
      userId: req.userId,
      read: false,
    });
    res.json({ success: true, data: notifications, unreadCount });
  } catch (error) {
    res.json({ success: true, data: [], unreadCount: 0 });
  }
});

app.put("/api/notifications/:id/read", authMiddleware, async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { read: true });
    res.json({ success: true });
  } catch (error) {
    res.json({ success: false });
  }
});

app.put("/api/notifications/read-all", authMiddleware, async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.userId, read: false },
      { read: true },
    );
    res.json({ success: true });
  } catch (error) {
    res.json({ success: false });
  }
});

// ============ ROUTES STATISTIQUES ============
app.get(
  "/api/users/stats",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    res.json({
      success: true,
      data: {
        total: await User.countDocuments(),
        apprenants: await User.countDocuments({ role: "apprenant" }),
        formateurs: await User.countDocuments({ role: "formateur" }),
        centres: await User.countDocuments({ role: "centre" }),
        admins: await User.countDocuments({ role: "admin" }),
        actifs: await User.countDocuments({ isActive: true }),
      },
    });
  },
);
app.get("/api/users/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
// ============ ROUTE DE VALIDATION DIRECTE (POST) ============
app.post("/api/auth/validate-account-direct", async (req, res) => {
  try {
    const { email, token } = req.body;

    console.log(`📝 Validation directe: ${email}`);

    // Vérifier si l'utilisateur existe
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "user_not_found",
        message: "Utilisateur non trouvé",
      });
    }

    // Vérifier si déjà validé
    if (user.isEmailValidated) {
      return res.status(200).json({
        success: false,
        error: "already_validated",
        message: "Email déjà validé",
        matricule: user.matricule,
        name: `${user.prenom} ${user.nom}`,
      });
    }

    // Vérifier le token
    if (user.validationToken !== token) {
      return res.status(400).json({
        success: false,
        error: "invalid_token",
        message: "Token invalide",
      });
    }

    // Valider l'email
    user.isEmailValidated = true;
    user.status = "pending_approval";
    user.validationToken = null;
    await user.save();

    console.log(`✅ Email validé: ${user.email}`);

    // Notifier les admins
    const admins = await User.find({ role: "admin" });
    for (const admin of admins) {
      try {
        await emailService.sendEmail(
          admin.email,
          `🔔 ${user.prenom} ${user.nom} a validé son email`,
          `
            <h2>Nouvel utilisateur à activer</h2>
            <p><strong>${user.prenom} ${user.nom}</strong></p>
            <p>Matricule: ${user.matricule}</p>
            <p>Email: ${user.email}</p>
            <a href="${process.env.FRONTEND_URL}/users">Activer maintenant</a>
          `,
        );
      } catch (err) {
        console.error(`Erreur envoi email à ${admin.email}:`, err.message);
      }
    }

    res.json({
      success: true,
      matricule: user.matricule,
      name: `${user.prenom} ${user.nom}`,
      message: "Email validé avec succès",
    });
  } catch (error) {
    console.error("❌ Erreur validation:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ============ ROUTES ADMIN - DEMANDES DES CENTRES ============

// GET - Récupérer toutes les demandes d'envoi
app.get(
  "/api/admin/demandes-envoi",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const DemandeEnvoi = mongoose.model("DemandeEnvoi");
      const ApprenantCentre = mongoose.model("ApprenantCentre");

      const demandes = await DemandeEnvoi.find().sort({ createdAt: -1 });

      // Pour chaque demande, récupérer les détails des apprenants
      const demandesWithDetails = await Promise.all(
        demandes.map(async (demande) => {
          let apprenants = [];

          // Si la demande a des apprenantsIds (ancienne méthode)
          if (demande.apprenantsIds && demande.apprenantsIds.length > 0) {
            apprenants = await ApprenantCentre.find({
              _id: { $in: demande.apprenantsIds },
            });
          }
          // Si la demande a des apprenantsData (nouvelle méthode via fichier)
          else if (
            demande.apprenantsData &&
            demande.apprenantsData.length > 0
          ) {
            apprenants = demande.apprenantsData;
          }

          return {
            _id: demande._id,
            centreId: demande.centreId,
            centreNom: demande.centreNom,
            apprenantsCount: demande.apprenantsCount,
            apprenantsIds: demande.apprenantsIds,
            apprenantsData: demande.apprenantsData, // Inclure les données brutes
            apprenants: apprenants.map((a) => ({
              _id: a._id,
              matricule: a.matricule,
              nom: a.nom,
              prenom: a.prenom,
              email: a.email,
              telephone: a.telephone,
            })),
            statut: demande.statut,
            createdAt: demande.createdAt,
            traitePar: demande.traitePar,
            traiteLe: demande.traiteLe,
            fichierNom: demande.fichierNom,
          };
        }),
      );

      res.json({ success: true, data: demandesWithDetails });
    } catch (error) {
      console.error("Erreur récupération demandes:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

// GET - Détails d'un apprenant par son ID (depuis ApprenantCentre)
app.get(
  "/api/admin/apprenant-details/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const ApprenantCentre = mongoose.model("ApprenantCentre");
      const apprenant = await ApprenantCentre.findById(req.params.id);

      if (!apprenant) {
        return res
          .status(404)
          .json({ success: false, message: "Apprenant non trouvé" });
      }

      res.json({ success: true, data: apprenant });
    } catch (error) {
      console.error("Erreur:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

// POST - Valider une demande d'envoi
app.post(
  "/api/admin/valider-demande/:demandeId",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const DemandeEnvoi = mongoose.model("DemandeEnvoi");
      const ApprenantCentre = mongoose.model("ApprenantCentre");

      const demande = await DemandeEnvoi.findById(req.params.demandeId);
      if (!demande) {
        return res
          .status(404)
          .json({ success: false, message: "Demande non trouvée" });
      }

      // Mettre à jour la demande
      demande.statut = "traite";
      demande.traitePar = req.userId;
      demande.traiteLe = new Date();
      await demande.save();

      // Mettre à jour le statut des apprenants
      await ApprenantCentre.updateMany(
        { _id: { $in: demande.apprenantsIds } },
        {
          $set: {
            statut: "valide",
            valideAdmin: true,
            valideAdminAt: new Date(),
          },
        },
      );
      // POST - Valider une demande d'envoi (remplacez l'existant)
      app.post(
        "/api/admin/valider-demande/:demandeId",
        authMiddleware,
        adminMiddleware,
        async (req, res) => {
          try {
            const DemandeEnvoi = mongoose.model("DemandeEnvoi");
            const ApprenantCentre = mongoose.model("ApprenantCentre");

            const demande = await DemandeEnvoi.findById(req.params.demandeId);
            if (!demande) {
              return res
                .status(404)
                .json({ success: false, message: "Demande non trouvée" });
            }

            console.log("📋 Demande trouvée:", {
              id: demande._id,
              apprenantsIds: demande.apprenantsIds,
              count: demande.apprenantsCount,
            });

            // Mettre à jour la demande
            demande.statut = "traite";
            demande.traitePar = req.userId;
            demande.traiteLe = new Date();
            await demande.save();

            // Mettre à jour le statut des apprenants
            const updateResult = await ApprenantCentre.updateMany(
              { _id: { $in: demande.apprenantsIds } },
              {
                $set: {
                  statut: "valide",
                  valideAdmin: true,
                  valideAdminAt: new Date(),
                },
              },
            );

            console.log("📝 Résultat mise à jour:", {
              matchedCount: updateResult.matchedCount,
              modifiedCount: updateResult.modifiedCount,
            });

            res.json({ success: true, message: "Demande validée avec succès" });
          } catch (error) {
            console.error("Erreur validation:", error);
            res.status(500).json({ success: false, message: error.message });
          }
        },
      );

      res.json({ success: true, message: "Demande validée avec succès" });
    } catch (error) {
      console.error("Erreur validation:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

// POST - Refuser une demande d'envoi
app.post(
  "/api/admin/refuser-demande/:demandeId",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const DemandeEnvoi = mongoose.model("DemandeEnvoi");
      const { commentaire } = req.body;

      const demande = await DemandeEnvoi.findById(req.params.demandeId);
      if (!demande) {
        return res
          .status(404)
          .json({ success: false, message: "Demande non trouvée" });
      }

      demande.statut = "refuse";
      demande.messageAdmin = commentaire || "";
      demande.traitePar = req.userId;
      demande.traiteLe = new Date();
      await demande.save();

      res.json({ success: true, message: "Demande refusée" });
    } catch (error) {
      console.error("Erreur refus:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

// GET - Statistiques des demandes
app.get(
  "/api/admin/demandes-statistiques",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const DemandeEnvoi = mongoose.model("DemandeEnvoi");

      const enAttente = await DemandeEnvoi.countDocuments({
        statut: "en_attente",
      });
      const traites = await DemandeEnvoi.countDocuments({ statut: "traite" });
      const refuses = await DemandeEnvoi.countDocuments({ statut: "refuse" });

      const totalApprenants = await DemandeEnvoi.aggregate([
        { $group: { _id: null, total: { $sum: "$apprenantsCount" } } },
      ]);

      res.json({
        success: true,
        data: {
          enAttente,
          traites,
          refuses,
          totalApprenants: totalApprenants[0]?.total || 0,
        },
      });
    } catch (error) {
      console.error("Erreur:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

// ============ ROUTES UTILISATEURS ============

// GET - Récupérer un utilisateur par son ID (AJOUTER CETTE ROUTE)
app.get("/api/users/:userId", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select("-password");
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "Utilisateur non trouvé" });
    }
    res.json({ success: true, data: user });
  } catch (error) {
    console.error("Erreur récupération utilisateur:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});
// ============ ROUTES POUR FORMATEURS ============

// GET - Récupérer les apprenants d'un service spécifique (pour formateur)
app.get(
  "/api/formateurs/:formateurId/apprenants",
  authMiddleware,
  async (req, res) => {
    try {
      const { formateurId } = req.params;
      const token = req.headers.authorization?.split(" ")[1];

      // 1. Vérifier que l'utilisateur est bien formateur
      const formateur = await User.findById(formateurId);
      if (!formateur || formateur.role !== "formateur") {
        return res
          .status(403)
          .json({ success: false, message: "Accès non autorisé" });
      }

      // 2. Récupérer le service du formateur
      const Affectation = mongoose.model("Affectation");
      const formateurAffectation = await Affectation.findOne({
        userId: formateurId,
        userType: "formateurs-ap",
        statut: "active",
      });

      if (!formateurAffectation) {
        return res.json({
          success: true,
          data: [],
          message: "Aucun service affecté",
        });
      }

      const serviceName = formateurAffectation.serviceNom;

      // 3. Récupérer les apprenants affectés à ce service
      const apprenantsAffectations = await Affectation.find({
        serviceNom: serviceName,
        userType: "apprenants",
        statut: "active",
      });

      if (apprenantsAffectations.length === 0) {
        return res.json({ success: true, data: [] });
      }

      // 4. Récupérer les détails des apprenants
      const apprenantsIds = apprenantsAffectations.map((a) => a.userId);
      const apprenants = await User.find({
        _id: { $in: apprenantsIds },
        role: "apprenant",
      }).select("-password");

      // 5. Ajouter les informations d'affectation
      const apprenantsWithAffectation = apprenants.map((apprenant) => {
        const affectation = apprenantsAffectations.find(
          (a) => a.userId === apprenant._id.toString(),
        );
        return {
          ...apprenant.toObject(),
          dateAffectation: affectation?.dateAffectation,
          serviceNom: affectation?.serviceNom,
        };
      });

      res.json({ success: true, data: apprenantsWithAffectation });
    } catch (error) {
      console.error("Erreur:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

// ============ ROUTES SOUMISSIONS POUR FORMATEURS ============
// GET - Récupérer toutes les soumissions d'un apprenant
app.get("/api/soumissions/:apprenantId", authMiddleware, async (req, res) => {
  try {
    const { apprenantId } = req.params;

    // Vérifier que l'utilisateur connecté est un formateur
    if (req.userRole !== "formateur") {
      return res
        .status(403)
        .json({ success: false, message: "Accès non autorisé" });
    }

    // Récupérer les soumissions d'exercices
    const Soumission = mongoose.model("Soumission");
    const soumissions = await Soumission.find({
      apprenantId: apprenantId,
    }).sort({ soumisLe: -1 });

    // Récupérer également les soumissions d'activités complètes
    const ActiviteSoumission = mongoose.model("ActiviteSoumission");
    const activiteSoumissions = await ActiviteSoumission.find({
      apprenantId: apprenantId,
    }).sort({ soumisLe: -1 });

    // Combiner les deux
    const allSoumissions = [...soumissions, ...activiteSoumissions];

    res.json({ success: true, data: allSoumissions });
  } catch (error) {
    console.error("Erreur récupération soumissions:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});
// ============ ROUTES ============
app.use("/api/affectations", authMiddleware, affectationsRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/bloc-notes", blocNoteRoutes);
app.use("/api/centre", authMiddleware, centreRoutes);
app.use("/api/formations", contenuFormationRoutes);
app.post('/api/formations/:formationId/upload-video', upload.single('video'), async (req, res) => {
  try {
    const { formationId } = req.params;
    const { titre, description } = req.body;
    const videoFile = req.file;
    
    // Sauvegarder la vidéo dans un dossier ou cloud storage
    const videoUrl = `/uploads/videos/${videoFile.filename}`;
    
    // Créer l'entrée dans la base de données
    const videoData = {
      titre,
      description,
      type: 'video',
      platform: 'local',
      url: videoUrl,
      embedUrl: videoUrl,
      formationId
    };
    
    // Sauvegarder dans MongoDB
    const savedVideo = await Ressource.create(videoData);
    
    res.json({ success: true, data: savedVideo });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============ DÉMARRAGE ============
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("\n========================================");
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
  console.log("========================================");
  console.log("📋 COMPTES :");
  console.log(
    `   👑 Admin:     ADMIN${new Date().getFullYear()}0001 / admin123`,
  );
  console.log(`   📧 Email admin: mounaxnadjat@gmail.com`);
  console.log("========================================");
  console.log("📋 RÔLES DISPONIBLES :");
  console.log(`   👨‍🎓 Apprenant (APP)`);
  console.log(`   👨‍🏫 Formateur (FRM)`);
  console.log(`   🏢 Centre de Formation (CTR)`);
  console.log("========================================\n");
});
