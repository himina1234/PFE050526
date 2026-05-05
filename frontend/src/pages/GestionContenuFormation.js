import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { 
  ArrowLeft, Video, BookOpen, FileText, Users, Sparkles, 
  Plus, Clock, Target, Award, Brain, PenTool, 
  FileQuestion, MessageSquare, Mic, Camera, 
  Briefcase, Calculator, Code, Globe, Music, 
  Palette, ShoppingBag, Truck, Wrench, GraduationCap,
  Computer, List, Grid, Search, Filter, Heart, Play, Download,
  ExternalLink, Calendar, CheckCircle, AlertCircle, X
} from "lucide-react";

// Components
import Loader from "../components/common/Loader";
import Message from "../components/common/Message";
import FormationInfo from "../components/formation/FormationInfo";
import ActivitiesTab from "../components/activities/ActivitiesTab";
import VideosTab from "../components/videos/VideosTab";
import ResourcesTab from "../components/resources/ResourcesTab";
import AddVideoModal from "../components/videos/AddVideoModal";
import AddActivityModal from "../components/activities/AddActivityModal";

// Services
import { API_URL, getAuthToken } from "../services/api";

const GestionContenuFormation = () => {
  const { formationId } = useParams();
  const navigate = useNavigate();
  
  // --- ÉTATS ---
  const [currentUser, setCurrentUser] = useState(null);
  const [formation, setFormation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [activeTab, setActiveTab] = useState("activites");
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [showActivityTypeModal, setShowActivityTypeModal] = useState(false);
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [apprenantsCount, setApprenantsCount] = useState(0);
  const [activites, setActivites] = useState([]);
  const [ressources, setRessources] = useState([]);
  const [videos, setVideos] = useState([]);
  const [selectedActivityType, setSelectedActivityType] = useState(null);

  // Types d'activités disponibles (SANS EXERCICE)
  const activityTypes = [
    { id: "quiz", name: "Quiz", icon: <FileQuestion size={24} />, color: "from-purple-500 to-purple-600", bg: "bg-purple-100", text: "text-purple-600", description: "Évaluez les connaissances avec des questions à choix multiples" },
    { id: "discussion", name: "Discussion", icon: <MessageSquare size={24} />, color: "from-green-500 to-green-600", bg: "bg-green-100", text: "text-green-600", description: "Forum de discussion et échanges" },
    { id: "video", name: "Vidéo", icon: <Video size={24} />, color: "from-red-500 to-red-600", bg: "bg-red-100", text: "text-red-600", description: "Contenu vidéo interactif" },
    { id: "oral", name: "Oral", icon: <Mic size={24} />, color: "from-pink-500 to-pink-600", bg: "bg-pink-100", text: "text-pink-600", description: "Présentation orale ou audio" },
    { id: "pratique", name: "Pratique", icon: <Wrench size={24} />, color: "from-orange-500 to-orange-600", bg: "bg-orange-100", text: "text-orange-600", description: "Mise en pratique des concepts" },
    { id: "projet", name: "Projet", icon: <Briefcase size={24} />, color: "from-indigo-500 to-indigo-600", bg: "bg-indigo-100", text: "text-indigo-600", description: "Travail de groupe ou individuel" },
    { id: "analyse", name: "Analyse", icon: <Brain size={24} />, color: "from-teal-500 to-teal-600", bg: "bg-teal-100", text: "text-teal-600", description: "Étude de cas et analyse" },
    { id: "simulation", name: "Simulation", icon: <Computer size={24} />, color: "from-cyan-500 to-cyan-600", bg: "bg-cyan-100", text: "text-cyan-600", description: "Simulation de situations réelles" },
    { id: "atelier", name: "Atelier", icon: <Wrench size={24} />, color: "from-amber-500 to-amber-600", bg: "bg-amber-100", text: "text-amber-600", description: "Atelier pratique" },
  ];

  // --- LOGIQUE DE CHARGEMENT ---
  const loadFormation = async () => {
    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_URL}/formations/${formationId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.success) setFormation(response.data.data);
    } catch (err) {
      setError("Impossible de charger la formation");
    }
  };

  const loadApprenantsCount = async () => {
    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_URL}/affectations`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.success) {
        const apprenantsAffectations = response.data.data.filter(
          (a) => a.userType === "apprenants" && a.formationId === formationId
        );
        setApprenantsCount(apprenantsAffectations.length);
      }
    } catch (err) {
      console.error("Erreur apprenants:", err);
    }
  };

  const loadData = async () => {
    try {
      const token = getAuthToken();
      
      const activitesRes = await axios.get(`${API_URL}/formations/${formationId}/activites`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (activitesRes.data?.success) setActivites(activitesRes.data.data);
      
      const ressourcesRes = await axios.get(`${API_URL}/formations/${formationId}/ressources`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (ressourcesRes.data?.success) {
        setRessources(ressourcesRes.data.data);
        setVideos(ressourcesRes.data.data.filter(r => r.type === "video"));
      }
    } catch (err) {
      console.error("Erreur chargement données:", err);
    }
  };

  const handleDeleteVideo = async (videoId) => {
    if (window.confirm("Voulez-vous vraiment supprimer cette vidéo ?")) {
      setDeleting(true);
      try {
        const token = getAuthToken();
        await axios.delete(`${API_URL}/formations/${formationId}/ressources/${videoId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSuccess("✅ Vidéo supprimée avec succès");
        await loadData();
      } catch (err) {
        setError("Erreur lors de la suppression de la vidéo");
      } finally {
        setDeleting(false);
        setTimeout(() => { setSuccess(null); setError(null); }, 3000);
      }
    }
  };

  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser");
    if (!savedUser) {
      navigate("/login");
      return;
    }
    setCurrentUser(JSON.parse(savedUser));
  }, [navigate]);

  useEffect(() => {
    const initPage = async () => {
      if (currentUser && formationId) {
        setLoading(true);
        await Promise.all([loadFormation(), loadData(), loadApprenantsCount()]);
        setLoading(false);
      }
    };
    initPage();
  }, [currentUser, formationId]);

  if (loading) return <Loader />;

  const tabsConfig = [
    { id: "activites", label: "Activités", icon: <BookOpen size={18} />, count: activites.length },
    { id: "videos", label: "Vidéos", icon: <Video size={18} />, count: videos.length },
    { id: "ressources", label: "Ressources", icon: <FileText size={18} />, count: ressources.filter(r => r.type !== "video").length },
  ];

  return (
    <div className="min-h-screen bg-[#f1f5f9]">
      <div className="max-w-[1400px] mx-auto p-6">
        
        {/* Header */}
        <header className="flex justify-between items-center mb-6">
          <button 
            onClick={() => navigate("/mes-formations")} 
            className="group flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-gray-600 hover:text-[#0055a2] transition-all shadow-sm"
          >
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium text-sm">Retour</span>
          </button>

          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-gray-100 shadow-sm">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-sm font-medium text-gray-700">{apprenantsCount} Apprenants</span>
          </div>
        </header>
        

        {/* Formation Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <FormationInfo formation={formation} apprenantsCount={apprenantsCount} />
        </motion.div>

        {/* Messages */}
        <AnimatePresence>
          {(success || error) && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mb-6 overflow-hidden"
            >
              <Message type={success ? "success" : "error"} message={success || error} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b bg-white rounded-t-xl px-2">
          {tabsConfig.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 text-sm font-medium flex items-center gap-2 transition-all ${
                activeTab === tab.id 
                ? "border-b-2 text-[#0055a2] border-[#0055a2]" 
                : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              <span className={`ml-1 px-2 py-0.5 rounded-full text-xs ${
                activeTab === tab.id ? "bg-[#0055a2]/10 text-[#0055a2]" : "bg-gray-100 text-gray-500"
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Contenu */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm min-h-[500px]"
        >
          {activeTab === "activites" && (
            <div>
              {/* Bouton pour voir les types d'activités */}
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">Activités pédagogiques</h2>
                  <p className="text-gray-500 text-sm mt-1">Créez et gérez le contenu de votre formation</p>
                </div>
                <button
                  onClick={() => setShowActivityTypeModal(true)}
                  className="px-5 py-2.5 bg-gradient-to-r from-[#0055a2] to-[#003366] text-white rounded-xl text-sm flex items-center gap-2 shadow-md hover:shadow-lg transition-all duration-300"
                >
                  <Plus size={16} /> Nouvelle activité
                </button>
              </div>

              <ActivitiesTab activities={activites} formationId={formationId} onRefresh={loadData} />
            </div>
          )}

          {activeTab === "videos" && (
            <>
              <VideosTab 
                videos={videos} 
                onAddVideo={() => setShowVideoModal(true)} 
                onDeleteVideo={handleDeleteVideo} 
                deleting={deleting} 
              />
              <AddVideoModal 
                isOpen={showVideoModal} 
                onClose={() => setShowVideoModal(false)} 
                formationId={formationId} 
                onRefresh={loadData} 
              />
            </>
          )}

          {activeTab === "ressources" && (
            <ResourcesTab resources={ressources} formationId={formationId} onRefresh={loadData} />
          )}
        </motion.div>
      </div>

      {/* Modal de sélection du type d'activité */}
      {showActivityTypeModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden shadow-2xl">
            
            {/* Header */}
            <div className="bg-gradient-to-r from-[#0055a2] to-[#003366] px-6 py-5">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <GraduationCap size={24} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Choisir un type d'activité</h3>
                    <p className="text-white/80 text-sm mt-0.5">Sélectionnez le format de votre activité pédagogique</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowActivityTypeModal(false)} 
                  className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-all hover:scale-110"
                >
                  ✕
                </button>
              </div>
            </div>
            
            {/* Grille des types d'activités */}
            <div className="p-6 max-h-[60vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activityTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => {
                      setSelectedActivityType(type);
                      setShowActivityTypeModal(false);
                      setShowActivityModal(true);
                    }}
                    className="group p-4 border border-gray-100 rounded-xl hover:shadow-lg transition-all duration-300 text-left hover:-translate-y-1 bg-white"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-12 h-12 ${type.bg} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                        <div className={type.text}>{type.icon}</div>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-800">{type.name}</h4>
                        <p className="text-xs text-gray-500 mt-1 leading-relaxed">{type.description}</p>
                        <div className="mt-2 flex items-center gap-1 text-xs text-[#0055a2] opacity-0 group-hover:opacity-100 transition-opacity">
                          <span>Créer</span>
                          <Plus size={12} />
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            
            {/* Footer */}
            <div className="border-t border-gray-100 p-5 bg-gray-50">
              <p className="text-xs text-gray-500 text-center">
                💡 Chaque type d'activité propose des fonctionnalités spécifiques adaptées à vos objectifs pédagogiques
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Modal de création d'activité */}
      <AddActivityModal
        isOpen={showActivityModal}
        onClose={() => setShowActivityModal(false)}
        formationId={formationId}
        onRefresh={loadData}
        activityType={selectedActivityType}
      />

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};

export default GestionContenuFormation;