// frontend/src/pages/ApprenantFormationContenu.js
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { 
  Loader2, Trophy, CheckCircle, AlertCircle, 
  ArrowLeft, Layers, BookOpen, Clock, Star, 
  ChevronRight, Download, ExternalLink, Video, 
  Link as LinkIcon, FileText, Award, MessageSquare, 
  Eye, Play, Send, Activity, Sparkles, Zap,
  GraduationCap, ThumbsUp, Heart, Volume2, Mic, Pause,
  HelpCircle, Target, Code, PenTool, MessageCircle,
  Brain, Wrench, Briefcase, Users, BarChart, User
} from "lucide-react";

// ============ CONSTANTES ============

const EXERCICE_TYPES = {
  qcm: { 
    name: "QCM", icon: <HelpCircle size={16} />, 
    color: "bg-purple-100 text-purple-700", border: "border-purple-200",
    gradient: "from-purple-50 to-purple-100", description: "Question à choix multiples"
  },
  auto: { 
    name: "Auto-évaluation", icon: <Target size={16} />, 
    color: "bg-blue-100 text-blue-700", border: "border-blue-200",
    gradient: "from-blue-50 to-blue-100", description: "Correction automatique"
  },
  manuel: { 
    name: "Réponse libre", icon: <PenTool size={16} />, 
    color: "bg-amber-100 text-amber-700", border: "border-amber-200",
    gradient: "from-amber-50 to-amber-100", description: "À corriger par le formateur"
  },
  vrai_faux: { 
    name: "Vrai / Faux", icon: <CheckCircle size={16} />, 
    color: "bg-red-100 text-red-700", border: "border-red-200",
    gradient: "from-red-50 to-red-100", description: "Vrai ou faux"
  },
  drag_drop: { 
    name: "Glisser-déposer", icon: <Layers size={16} />, 
    color: "bg-yellow-100 text-yellow-700", border: "border-yellow-200",
    gradient: "from-yellow-50 to-yellow-100", description: "Ordonner les éléments"
  },
  texte_trous: { 
    name: "Texte à trous", icon: <FileText size={16} />, 
    color: "bg-teal-100 text-teal-700", border: "border-teal-200",
    gradient: "from-teal-50 to-teal-100", description: "Compléter le texte"
  },
  correspondance: { 
    name: "Correspondance", icon: <Users size={16} />, 
    color: "bg-pink-100 text-pink-700", border: "border-pink-200",
    gradient: "from-pink-50 to-pink-100", description: "Associer les éléments"
  },
  exercice: { 
    name: "Exercice classique", icon: <BookOpen size={16} />, 
    color: "bg-orange-100 text-orange-700", border: "border-orange-200",
    gradient: "from-orange-50 to-orange-100", description: "Exercice standard"
  },
};

const RESSOURCE_TYPES = {
  document: { icon: <FileText size={14} />, color: "text-blue-500", bg: "bg-blue-50" },
  video: { icon: <Video size={14} />, color: "text-red-500", bg: "bg-red-50" },
  lien: { icon: <LinkIcon size={14} />, color: "text-green-500", bg: "bg-green-50" },
  pdf: { icon: <FileText size={14} />, color: "text-orange-500", bg: "bg-orange-50" }
};

// ============ SOUS-COMPOSANTS ============

const AudioPlayer = ({ audioUrl, title }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef(null);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) audioRef.current.pause();
      else audioRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const total = audioRef.current.duration;
      if (total) setProgress((current / total) * 100);
    }
  };

  if (!audioUrl) return null;

  return (
    <div className="bg-gradient-to-r from-indigo-50 to-slate-50 rounded-2xl p-4 border border-indigo-100">
      <div className="flex items-center gap-4">
        <button
          onClick={togglePlay}
          className="w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center hover:bg-indigo-700 transition-all shadow-sm"
        >
          {isPlaying ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
        </button>
        <div className="flex-1">
          <div className="flex justify-between items-center mb-1">
            <div className="flex items-center gap-2">
              <Mic size={14} className="text-indigo-500" />
              <span className="text-xs font-medium text-slate-600">Message vocal du formateur</span>
            </div>
            <span className="text-[10px] text-slate-400">{title}</span>
          </div>
          <div className="relative h-1.5 bg-slate-200 rounded-full cursor-pointer">
            <div className="absolute left-0 top-0 h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>
      <audio ref={audioRef} src={audioUrl} onTimeUpdate={handleTimeUpdate} onEnded={() => setIsPlaying(false)} className="hidden" />
    </div>
  );
};

// Carte profil apprenant
const ApprenantCard = ({ apprenant }) => {
  if (!apprenant) return null;
  const initiales = `${apprenant.prenom?.[0] || ""}${apprenant.nom?.[0] || ""}`.toUpperCase();

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm flex items-center gap-4 mb-6">
      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-lg shadow-sm flex-shrink-0">
        {apprenant.photo
          ? <img src={apprenant.photo} alt="profil" className="w-full h-full object-cover rounded-xl" />
          : initiales || <User size={20} />
        }
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-slate-800 truncate">
          {apprenant.prenom} {apprenant.nom}
        </p>
        <p className="text-xs text-slate-400 truncate">{apprenant.email}</p>
      </div>
      {apprenant.niveau && (
        <span className="text-[10px] font-bold bg-indigo-50 text-indigo-600 px-2 py-1 rounded-full flex-shrink-0">
          {apprenant.niveau}
        </span>
      )}
    </div>
  );
};

const ResourcesSection = ({ ressources }) => {
  const [activeCategory, setActiveCategory] = useState("all");
  
  const categories = [
    { id: "all", name: "Toutes", icon: <Layers size={14} />, count: ressources.length },
    { id: "document", name: "Documents", icon: <FileText size={14} />, count: ressources.filter(r => r.type === "document").length },
    { id: "video", name: "Vidéos", icon: <Video size={14} />, count: ressources.filter(r => r.type === "video").length },
    { id: "lien", name: "Liens utiles", icon: <LinkIcon size={14} />, count: ressources.filter(r => r.type === "lien").length }
  ];

  const filteredRessources = activeCategory === "all" ? ressources : ressources.filter(r => r.type === activeCategory);

  if (ressources.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm mb-8 overflow-hidden">
      <div className="p-5 border-b border-slate-100 bg-slate-50/50">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-100 rounded-xl flex items-center justify-center">
              <Download size={16} className="text-indigo-600" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800">Ressources pédagogiques</h3>
              <p className="text-xs text-slate-400">{ressources.length} documents disponibles</p>
            </div>
          </div>
          <div className="flex gap-1 bg-slate-100 rounded-xl p-1">
            {categories.map(cat => (
              <button key={cat.id} onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                  activeCategory === cat.id ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}>
                {cat.icon}<span>{cat.name}</span>
                <span className={`text-[9px] ${activeCategory === cat.id ? "text-indigo-400" : "text-slate-400"}`}>({cat.count})</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filteredRessources.map((r) => {
            const typeConfig = RESSOURCE_TYPES[r.type] || RESSOURCE_TYPES.document;
            return (
              <a key={r._id} href={r.url} target="_blank" rel="noopener noreferrer"
                className="group flex items-center gap-3 p-3 bg-slate-50 rounded-xl hover:bg-white hover:shadow-md transition-all duration-300 border border-transparent hover:border-slate-100">
                <div className={`w-8 h-8 rounded-lg ${typeConfig.bg} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <div className={typeConfig.color}>{typeConfig.icon}</div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate group-hover:text-indigo-600 transition-colors">{r.titre}</p>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider">{r.type}</p>
                </div>
                <ExternalLink size={12} className="text-slate-300 group-hover:text-indigo-400 transition-colors" />
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const ExercicesSection = ({ exercices, activityId, formationId, userId, onNavigate, completedExercices, notesFormateur }) => {
  const exercicesByType = exercices.reduce((acc, ex) => {
    const type = ex.validationType || ex.type || "auto";
    if (!acc[type]) acc[type] = [];
    acc[type].push(ex);
    return acc;
  }, {});

  const getTypeConfig = (type) => EXERCICE_TYPES[type] || EXERCICE_TYPES.auto;
  const isExerciceCompleted = (exerciceId) => completedExercices[`${activityId}_${exerciceId}`] === true;
  const getNoteForExercice = (exerciceId) => notesFormateur?.[exerciceId];

  if (exercices.length === 0) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-1 h-6 bg-gradient-to-b from-indigo-500 to-violet-500 rounded-full" />
          <h3 className="font-bold text-slate-800 text-lg">Exercices à réaliser</h3>
        </div>
        <span className="text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded-full">
          {exercices.filter(ex => isExerciceCompleted(ex._id)).length}/{exercices.length} complétés
        </span>
      </div>

      <div className="space-y-4">
        {Object.entries(exercicesByType).map(([type, typeExercices]) => {
          const typeConfig = getTypeConfig(type);
          const completedCount = typeExercices.filter(ex => isExerciceCompleted(ex._id)).length;
          return (
            <div key={type} className="overflow-hidden">
              <div className={`flex items-center gap-2 mb-3 px-2 py-1.5 bg-gradient-to-r ${typeConfig.gradient} rounded-xl`}>
                <div className={`w-6 h-6 rounded-lg ${typeConfig.color.split(' ')[0]} flex items-center justify-center`}>
                  {typeConfig.icon}
                </div>
                <span className="text-xs font-bold text-slate-700">{typeConfig.name}</span>
                <span className="text-[9px] text-slate-400">{typeConfig.description}</span>
                <div className="flex-1" />
                <span className="text-[10px] font-medium text-slate-500">{completedCount}/{typeExercices.length}</span>
              </div>
              <div className="space-y-2 ml-2">
                {typeExercices.map((exercice, idx) => {
                  const completed = isExerciceCompleted(exercice._id);
                  const note = getNoteForExercice(exercice._id);
                  return (
                    <div key={exercice._id}
                      className={`group bg-white rounded-xl border transition-all duration-300 hover:shadow-sm ${completed ? "border-emerald-100" : "border-slate-100"}`}>
                      <div className="p-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold transition-all ${
                            completed ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-600"
                          }`}>
                            {completed ? <CheckCircle size={16} /> : idx + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className={`text-sm font-semibold truncate ${completed ? "text-slate-700" : "text-slate-800"}`}>{exercice.titre}</h4>
                              {completed && <span className="text-[9px] font-bold bg-emerald-100 text-emerald-600 px-1.5 py-0.5 rounded-full">Fait</span>}
                              {note !== undefined && <span className="text-[9px] font-bold bg-amber-100 text-amber-600 px-1.5 py-0.5 rounded-full">Note: {note}/20</span>}
                            </div>
                            <p className="text-xs text-slate-400 truncate">{typeConfig.description}</p>
                          </div>
                        </div>
                        <button onClick={() => onNavigate(exercice)}
                          className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                            completed ? "bg-slate-100 text-slate-500 hover:bg-slate-200" : "bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-sm"
                          }`}>
                          {completed ? <Eye size={12} /> : <Play size={12} />}
                          {completed ? "Revoir" : "Commencer"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============ COMPOSANT PRINCIPAL ============

const ApprenantFormationContenu = () => {
  const { formationId } = useParams();
  const navigate = useNavigate();

  // --- États ---
  const [apprenant, setApprenant] = useState(null);         // ✅ Données complètes apprenant
  const [formation, setFormation] = useState(null);
  const [activites, setActivites] = useState([]);
  const [ressources, setRessources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedActivite, setSelectedActivite] = useState(null);
  const [activitesCompleted, setActivitesCompleted] = useState({});
  const [formationCompleted, setFormationCompleted] = useState(false);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState(null);
  const [currentProgress, setCurrentProgress] = useState(0);
  const [soumissionsActivites, setSoumissionsActivites] = useState({});
  const [viewMode, setViewMode] = useState(false);
  const [completedExercices, setCompletedExercices] = useState({});

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
  const getAuthToken = () => localStorage.getItem("token");

  // Récupère les infos de base depuis localStorage (pour démarrer sans attendre le backend)
  const userLocal = JSON.parse(localStorage.getItem("currentUser") || "{}");
  const userId = userLocal?.id || userLocal?._id;
  const userNom = `${userLocal?.prenom || ""} ${userLocal?.nom || ""}`.trim();

  // ============ CHARGEMENT APPRENANT ============

  const loadApprenant = useCallback(async () => {
    if (!userId) return;
    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_URL}/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setApprenant(response.data.data);
        // Met à jour le localStorage pour garder les données fraîches
        localStorage.setItem("currentUser", JSON.stringify(response.data.data));
      }
    } catch (error) {
      console.error("Erreur chargement apprenant:", error);
      // Fallback : utiliser les données du localStorage
      setApprenant(userLocal);
    }
  }, [userId, API_URL]);

  // ============ AUTRES CHARGEMENTS ============

  const loadFormation = async () => {
    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_URL}/formations/${formationId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.success) setFormation(response.data.data);
    } catch (error) { console.error(error); }
  };

  const loadActivites = async () => {
    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_URL}/formations/${formationId}/activites`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setActivites(response.data.data);
        const completed = JSON.parse(localStorage.getItem(`activites_completed_${formationId}_${userId}`) || "{}");
        const firstIncomplete = response.data.data.find(a => !completed[a._id]);
        if (firstIncomplete) { setSelectedActivite(firstIncomplete); setViewMode(false); }
        else if (response.data.data[0]) { setSelectedActivite(response.data.data[0]); setViewMode(true); }
      }
    } catch (error) { console.error(error); }
  };

  const loadRessources = async () => {
    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_URL}/formations/${formationId}/ressources`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) setRessources(response.data.data);
    } catch (error) { console.error(error); } finally { setLoading(false); }
  };

  const loadActivitesCompleted = useCallback(() => {
    try {
      const saved = localStorage.getItem(`activites_completed_${formationId}_${userId}`);
      const completed = saved ? JSON.parse(saved) : {};
      setActivitesCompleted(completed);
      return completed;
    } catch (error) { return {}; }
  }, [formationId, userId]);

  const loadCompletedExercices = useCallback(() => {
    const completed = {};
    activites.forEach(activity => {
      activity.exercices?.forEach(exercice => {
        const key = `exercice_submitted_${formationId}_${activity._id}_${exercice._id}_${userId}`;
        if (localStorage.getItem(key) === "true") {
          completed[`${activity._id}_${exercice._id}`] = true;
        }
      });
    });
    setCompletedExercices(completed);
  }, [activites, formationId, userId]);

  const fetchSoumissionsActivites = async () => {
    try {
      const token = getAuthToken();
      const response = await axios.get(
        `${API_URL}/formations/${formationId}/soumissions-activites/apprenant/${userId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        const map = {};
        response.data.data.forEach(s => { map[s.activiteId] = s; });
        setSoumissionsActivites(map);
        return map;
      }
    } catch (error) { console.error("Erreur:", error); return {}; }
  };

  // ============ EFFECTS ============

  useEffect(() => {
    if (!userId) { navigate("/login"); return; }
    loadApprenant();
    loadFormation();
    loadActivites();
    loadRessources();
    loadActivitesCompleted();
    fetchSoumissionsActivites();
  }, [formationId]);

  useEffect(() => {
    if (activites.length > 0) {
      const completedCount = activites.filter(a => activitesCompleted[a._id]).length;
      setCurrentProgress(Math.round((completedCount / activites.length) * 100));
      if (completedCount === activites.length && !formationCompleted) setFormationCompleted(true);
    }
    loadCompletedExercices();
  }, [activites, activitesCompleted, formationCompleted, loadCompletedExercices]);

  useEffect(() => {
    const handleExerciceCompleted = () => {
      setTimeout(() => { loadActivitesCompleted(); fetchSoumissionsActivites(); loadCompletedExercices(); }, 300);
    };
    window.addEventListener("exerciceCompleted", handleExerciceCompleted);
    window.addEventListener("storage", handleExerciceCompleted);
    return () => {
      window.removeEventListener("exerciceCompleted", handleExerciceCompleted);
      window.removeEventListener("storage", handleExerciceCompleted);
    };
  }, [loadActivitesCompleted, loadCompletedExercices]);

  // ============ HELPERS ============

  const areAllExercicesCompletedForActivite = useCallback((activite) => {
    if (!activite.exercices || activite.exercices.length === 0) return true;
    return activite.exercices.every(exercice => {
      const key = `exercice_submitted_${formationId}_${activite._id}_${exercice._id}_${userId}`;
      return localStorage.getItem(key) === "true";
    });
  }, [formationId, userId]);

  const getAllExercicesAnswers = (activite) => {
    const answers = [];
    activite.exercices?.forEach(exercice => {
      const answerKey = `exercice_answer_${formationId}_${activite._id}_${exercice._id}_${userId}`;
      const savedAnswer = localStorage.getItem(answerKey);
      if (savedAnswer) {
        try {
          const data = JSON.parse(savedAnswer);
          answers.push({ exerciceId: exercice._id, exerciceTitre: exercice.titre, reponse: data.answer, note: data.note || null, submittedAt: data.submittedAt || new Date().toISOString() });
        } catch (e) { console.error("Erreur parsing réponse:", e); }
      }
    });
    return answers;
  };

  const handleSelectActivite = (activite) => {
    setSelectedActivite(activite);
    setViewMode(activitesCompleted[activite._id] === true);
  };

  const navigateToExercice = (activite, exercice) => {
    navigate(`/apprenant/formation/${formationId}/activite/${activite._id}/exercice/${exercice._id}`);
  };

  const handleTerminerActivite = async () => {
    setSending(true);
    try {
      const toutesReponses = getAllExercicesAnswers(selectedActivite);
      if (toutesReponses.length === 0) {
        setMessage({ type: "error", text: "Aucune réponse trouvée." });
        setTimeout(() => setMessage(null), 3000);
        setSending(false);
        return;
      }
      const token = getAuthToken();
      const response = await axios.post(
        `${API_URL}/formations/${formationId}/soumettre-activite`,
        {
          formationId, activiteId: selectedActivite._id, activiteTitre: selectedActivite.titre,
          apprenantId: userId,
          apprenantNom: apprenant ? `${apprenant.prenom} ${apprenant.nom}`.trim() : userNom,
          reponses: toutesReponses, soumisLe: new Date().toISOString(), statut: "en_attente",
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        const newCompleted = { ...activitesCompleted, [selectedActivite._id]: true };
        localStorage.setItem(`activites_completed_${formationId}_${userId}`, JSON.stringify(newCompleted));
        setActivitesCompleted(newCompleted);
        setViewMode(true);
        await fetchSoumissionsActivites();
        setMessage({ type: "success", text: "✅ Activité soumise !" });
        setTimeout(() => setMessage(null), 3000);
        const nextActivite = activites.find(a => !newCompleted[a._id] && a._id !== selectedActivite._id);
        if (nextActivite && window.confirm("Passer à l'activité suivante ?")) handleSelectActivite(nextActivite);
      }
    } catch (error) {
      setMessage({ type: "error", text: "Erreur lors de la soumission" });
      setTimeout(() => setMessage(null), 3000);
    } finally { setSending(false); }
  };

  const isExerciceCompleted = (activiteId, exerciceId) => completedExercices[`${activiteId}_${exerciceId}`] === true;
  const isActiviteCompleted = (activiteId) => activitesCompleted[activiteId] === true;
  const isReadyToComplete = () => selectedActivite && areAllExercicesCompletedForActivite(selectedActivite);

  const getNotesByExercice = (soumission) => {
    if (!soumission?.reponses) return {};
    return soumission.reponses.reduce((acc, r) => { acc[r.exerciceId] = r.note; return acc; }, {});
  };

  // ============ RENDU ============

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-4">
        <div className="relative">
          <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
          <Loader2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-600" size={20} />
        </div>
        <p className="text-slate-500 font-medium animate-pulse">Chargement de votre parcours...</p>
      </div>
    );
  }

  const displayApprenant = apprenant || userLocal;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-xl border-b border-slate-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate("/apprenant/mes-formations")}
              className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
              <ArrowLeft size={20} />
            </button>
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <div className="flex items-center gap-2">
                <GraduationCap size={16} className="text-indigo-500" />
                <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">Formation</span>
              </div>
              <h1 className="text-lg font-bold text-slate-800">{formation?.titre}</h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Infos apprenant dans le header */}
            {displayApprenant && (
              <div className="hidden md:flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {displayApprenant.photo
                    ? <img src={displayApprenant.photo} alt="profil" className="w-full h-full object-cover rounded-lg" />
                    : `${displayApprenant.prenom?.[0] || ""}${displayApprenant.nom?.[0] || ""}`.toUpperCase()
                  }
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-700 leading-none">{displayApprenant.prenom} {displayApprenant.nom}</p>
                  <p className="text-[9px] text-slate-400 mt-0.5">{displayApprenant.email}</p>
                </div>
              </div>
            )}

            <div className="hidden md:block">
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Progression</p>
                  <p className="text-sm font-bold text-indigo-600">{currentProgress}%</p>
                </div>
                <div className="w-32 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all" style={{ width: `${currentProgress}%` }} />
                </div>
              </div>
            </div>
            <div className="px-3 py-1.5 bg-indigo-50 rounded-full flex items-center gap-1.5">
              <Sparkles size={12} className="text-indigo-500" />
              <span className="text-[10px] font-bold text-indigo-600">
                {activites.filter(a => activitesCompleted[a._id]).length}/{activites.length}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Banner formation terminée */}
      {formationCompleted && (
        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-3 px-6 text-center">
          <div className="flex items-center justify-center gap-3">
            <Trophy size={18} className="animate-bounce" />
            <span className="text-sm font-medium">Félicitations {displayApprenant?.prenom} ! Formation terminée avec succès.</span>
            <button onClick={() => navigate("/apprenant/mes-formations")} className="px-3 py-1 bg-white/20 rounded-lg text-xs font-bold hover:bg-white/30">Voir tableau de bord</button>
          </div>
        </div>
      )}

      {/* Toast */}
      {message && (
        <div className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 animate-slide-up ${
          message.type === "success" ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
        }`}>
          {message.type === "success" ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          <span className="text-sm font-medium">{message.text}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-6 px-6 py-8">

        {/* Sidebar */}
        <aside className="lg:w-80 flex-shrink-0">
          {/* Carte apprenant dans la sidebar */}
          <ApprenantCard apprenant={displayApprenant} />

          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm sticky top-24">
            <div className="p-4 border-b border-slate-100 bg-slate-50/30">
              <h2 className="font-bold text-slate-700 text-sm uppercase tracking-wider">Programme</h2>
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="text-slate-400">Progression du cours</span>
                <span className="font-bold text-indigo-600">
                  {Math.round((activites.filter(a => activitesCompleted[a._id]).length / (activites.length || 1)) * 100)}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all"
                  style={{ width: `${(activites.filter(a => activitesCompleted[a._id]).length / (activites.length || 1)) * 100}%` }} />
              </div>
            </div>

            <div className="divide-y divide-slate-50 max-h-[calc(100vh-320px)] overflow-y-auto">
              {activites.map((activite, idx) => {
                const completed = isActiviteCompleted(activite._id);
                const active = selectedActivite?._id === activite._id;
                const soumission = soumissionsActivites[activite._id];
                return (
                  <button key={activite._id} onClick={() => handleSelectActivite(activite)}
                    className={`w-full text-left p-4 transition-all duration-200 hover:bg-slate-50 group ${active ? "bg-indigo-50/50 border-l-4 border-l-indigo-500" : ""}`}>
                    <div className="flex items-start gap-3">
                      <div className={`shrink-0 w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold transition-all ${
                        completed ? "bg-emerald-100 text-emerald-700" : active ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-100 text-slate-400"
                      }`}>
                        {completed ? <CheckCircle size={14} /> : idx + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-semibold truncate ${active ? "text-indigo-700" : "text-slate-700"}`}>{activite.titre}</p>
                        <div className="flex items-center gap-2 mt-1">
                          {activite.exercices?.length > 0 && (
                            <span className="text-[9px] font-bold text-slate-400 uppercase">📝 {activite.exercices.length} exos</span>
                          )}
                          {soumission?.statut === "corrige" && soumission.moyenne && (
                            <span className="text-[9px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full">
                              {soumission.moyenne.toFixed(0)}/20
                            </span>
                          )}
                        </div>
                      </div>
                      <ChevronRight size={14} className={`text-slate-300 transition-transform ${active ? "translate-x-1 text-indigo-400" : ""}`} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Contenu principal */}
        <main className="flex-1 min-w-0">
          {selectedActivite ? (
            <div className="space-y-6">
              {/* En-tête activité */}
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-6 h-6 bg-indigo-100 rounded-lg flex items-center justify-center">
                        <Activity size={14} className="text-indigo-600" />
                      </div>
                      <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">Activité en cours</span>
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight mb-2">{selectedActivite.titre}</h2>
                    <p className="text-slate-500 leading-relaxed">{selectedActivite.description}</p>
                    {selectedActivite.objectifs?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {selectedActivite.objectifs.slice(0, 3).map((obj, i) => (
                          <span key={i} className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">🎯 {obj}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  {viewMode && (
                    <div className="px-3 py-1.5 bg-emerald-50 rounded-xl flex items-center gap-1.5">
                      <CheckCircle size={14} className="text-emerald-600" />
                      <span className="text-xs font-bold text-emerald-700 uppercase">Validée</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Message vocal */}
              {selectedActivite.audioUrl && (
                <AudioPlayer audioUrl={selectedActivite.audioUrl} title={selectedActivite.titre} />
              )}

              {/* Feedback formateur */}
              {soumissionsActivites[selectedActivite._id]?.statut === "corrige" && (
                <div className="bg-gradient-to-r from-violet-500 to-indigo-600 rounded-2xl p-6 text-white shadow-lg">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Award size={18} />
                      <h3 className="font-bold text-sm uppercase tracking-wider">Feedback personnalisé</h3>
                    </div>
                    <div className="px-3 py-1 bg-white/20 rounded-full text-xs font-black">
                      {soumissionsActivites[selectedActivite._id].moyenne?.toFixed(1)} / 20
                    </div>
                  </div>
                  <p className="text-sm font-medium opacity-90 italic mb-4">
                    "{soumissionsActivites[selectedActivite._id].feedback || "Excellent travail, vous maîtrisez bien les concepts clés !"}"
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {soumissionsActivites[selectedActivite._id].reponses?.slice(0, 4).map((rep, idx) => (
                      <div key={idx} className="bg-white/10 rounded-xl px-3 py-2 text-[11px] font-bold flex justify-between items-center">
                        <span className="truncate">Ex {idx + 1}</span>
                        <span>{rep.note || "—"}/20</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Exercices */}
              {selectedActivite.exercices?.length > 0 && (
                <ExercicesSection
                  exercices={selectedActivite.exercices}
                  activityId={selectedActivite._id}
                  formationId={formationId}
                  userId={userId}
                  onNavigate={(exercice) => navigateToExercice(selectedActivite, exercice)}
                  completedExercices={completedExercices}
                  notesFormateur={getNotesByExercice(soumissionsActivites[selectedActivite._id])}
                />
              )}

              {/* Ressources */}
              {ressources.length > 0 && <ResourcesSection ressources={ressources} />}

              {/* Footer validation */}
              {!viewMode && !isActiviteCompleted(selectedActivite._id) && (
                <div className="sticky bottom-6 z-20 mt-4">
                  <div className="bg-white/90 backdrop-blur-xl border border-slate-200 rounded-2xl p-4 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl ${isReadyToComplete() ? "bg-emerald-50" : "bg-amber-50"}`}>
                        {isReadyToComplete()
                          ? <Heart size={18} className="text-emerald-600" />
                          : <AlertCircle size={18} className="text-amber-600" />}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">
                          {isReadyToComplete() ? "Prêt à être soumis !" : "Validation en attente"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {isReadyToComplete()
                            ? "Vous avez complété tous les exercices"
                            : `${selectedActivite.exercices?.filter(ex => !isExerciceCompleted(selectedActivite._id, ex._id)).length || 0} exercice(s) restant(s)`}
                        </p>
                      </div>
                    </div>
                    <button onClick={handleTerminerActivite} disabled={sending || !isReadyToComplete()}
                      className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                        isReadyToComplete()
                          ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:shadow-lg hover:scale-[1.02]"
                          : "bg-slate-100 text-slate-300 cursor-not-allowed"
                      }`}>
                      {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                      {sending ? "Envoi..." : "Valider mon travail"}
                    </button>
                  </div>
                </div>
              )}

              {/* État final */}
              {viewMode && (
                <div className="text-center py-10">
                  <div className="w-16 h-16 mx-auto bg-gradient-to-br from-emerald-50 to-slate-100 rounded-full flex items-center justify-center mb-3">
                    <Trophy size={28} className="text-emerald-500" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-1">Activité terminée !</h3>
                  <p className="text-slate-500 text-sm max-w-sm mx-auto">
                    {soumissionsActivites[selectedActivite._id]?.statut === "corrige"
                      ? "Consultez le feedback détaillé de votre formateur ci-dessus."
                      : "Votre travail est en cours de correction."}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-sm">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <GraduationCap size={36} className="text-slate-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-700 mb-1">Prêt à apprendre ?</h3>
              <p className="text-slate-400 text-sm max-w-sm mx-auto">
                Sélectionnez un module dans le programme ci-contre pour commencer votre parcours.
              </p>
            </div>
          )}
        </main>
      </div>

      <style>{`
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up { animation: slide-up 0.3s ease-out; }
      `}</style>
    </div>
  );
};

export default ApprenantFormationContenu;