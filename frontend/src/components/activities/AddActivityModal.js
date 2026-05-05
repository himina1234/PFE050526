import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { 
  X, Clock, Timer, TrendingUp, Target, AlertCircle, CheckCircle, 
  Loader2, FileQuestion, PenTool, MessageSquare, Video, Mic, 
  Wrench, Briefcase, Brain, Computer, GraduationCap, Play, Pause, Trash2 
} from 'lucide-react';
import { API_URL, getAuthToken } from '../../services/api';
import VoiceRecorder from '../common/VoiceRecorder';

const AddActivityModal = ({ isOpen, onClose, formationId, onRefresh, activityType }) => {
  const [form, setForm] = useState({ 
    titre: "", 
    description: "", 
    duree: "", 
    tempsTotal: "", 
    tentativeMax: 1, 
    scoreMin: 0,
    type: activityType?.id || "exercice",
    audioUrl: null
  });
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const modalRef = useRef(null);
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const getTypeIcon = (typeId) => {
    const icons = {
      quiz: <FileQuestion size={18} />,
      exercice: <PenTool size={18} />,
      discussion: <MessageSquare size={18} />,
      video: <Video size={18} />,
      oral: <Mic size={18} />,
      pratique: <Wrench size={18} />,
      projet: <Briefcase size={18} />,
      analyse: <Brain size={18} />,
      simulation: <Computer size={18} />,
      atelier: <Wrench size={18} />
    };
    return icons[typeId] || <GraduationCap size={18} />;
  };

  const getTypeColor = (typeId) => {
    const colors = {
      quiz: "from-purple-500 to-purple-600",
      exercice: "from-blue-500 to-blue-600",
      discussion: "from-green-500 to-green-600",
      video: "from-red-500 to-red-600",
      oral: "from-pink-500 to-pink-600",
      pratique: "from-orange-500 to-orange-600",
      projet: "from-indigo-500 to-indigo-600",
      analyse: "from-teal-500 to-teal-600",
      simulation: "from-cyan-500 to-cyan-600",
      atelier: "from-amber-500 to-amber-600"
    };
    return colors[typeId] || "from-[#0055a2] to-[#003366]";
  };

  const handleSubmit = async () => {
    if (!form.titre.trim()) {
      setErrorMessage("Veuillez saisir un titre");
      scrollToTop();
      setTimeout(() => setErrorMessage(null), 3000);
      return;
    }
    
    setLoading(true);
    setErrorMessage(null);
    
    try {
      const token = getAuthToken();
      const dataToSend = {
        ...form,
        audioUrl: audioUrl || null
      };
      
      await axios.post(`${API_URL}/formations/${formationId}/activites`, dataToSend, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      setSuccessMessage("Activité créée avec succès !");
      
      setTimeout(() => {
        onRefresh();
        onClose();
        resetForm();
      }, 1500);
      
    } catch (error) {
      console.error("Erreur:", error);
      setErrorMessage(error.response?.data?.message || "Erreur lors de la création");
      scrollToTop();
      setTimeout(() => setErrorMessage(null), 4000);
    } finally {
      setLoading(false);
      setTimeout(() => setSuccessMessage(null), 1000);
    }
  };

  const resetForm = () => {
    setForm({ 
      titre: "", 
      description: "", 
      duree: "", 
      tempsTotal: "", 
      tentativeMax: 1, 
      scoreMin: 0,
      type: activityType?.id || "exercice"
    });
    setAudioUrl(null);
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const scrollToTop = () => {
    if (modalRef.current) {
      modalRef.current.scrollTop = 0;
    }
  };

  const playAudio = () => {
    if (audioRef.current) {
      audioRef.current.play();
      setIsPlaying(true);
      audioRef.current.onended = () => setIsPlaying(false);
    }
  };

  const pauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const typeName = activityType?.name || "Activité";

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl transform transition-all animate-slideUp">
        
        <div className={`bg-gradient-to-r ${getTypeColor(form.type)} px-6 py-5`}>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                {getTypeIcon(form.type)}
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Créer une {typeName}</h3>
                <p className="text-white/80 text-sm mt-0.5">Ajoutez du contenu pédagogique</p>
              </div>
            </div>
            <button onClick={handleClose} className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-all duration-200 hover:scale-110">
              <X size={18} className="text-white" />
            </button>
          </div>
        </div>
        
        <div ref={modalRef} className="p-6 max-h-[70vh] overflow-y-auto scroll-smooth">
          
          {errorMessage && (
            <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 rounded-xl flex items-center gap-2 animate-slideDown">
              <AlertCircle size={18} className="text-red-500 flex-shrink-0" />
              <span className="text-red-700 text-sm flex-1">{errorMessage}</span>
            </div>
          )}
          {successMessage && (
            <div className="mb-4 p-3 bg-green-50 border-l-4 border-green-500 rounded-xl flex items-center gap-2 animate-slideDown">
              <CheckCircle size={18} className="text-green-500 flex-shrink-0" />
              <span className="text-green-700 text-sm flex-1">{successMessage}</span>
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Titre <span className="text-red-500">*</span>
              </label>
              <input 
                type="text" 
                placeholder={`Ex: ${typeName} sur les services postaux`} 
                value={form.titre} 
                onChange={(e) => setForm({...form, titre: e.target.value})} 
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0055a2] focus:border-transparent transition-all duration-200 bg-gray-50/50"
                autoFocus
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
              <textarea 
                placeholder="Décrivez le contenu de cette activité..." 
                value={form.description} 
                onChange={(e) => setForm({...form, description: e.target.value})} 
                rows="3" 
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0055a2] focus:border-transparent transition-all duration-200 resize-none bg-gray-50/50"
              />
            </div>
            
            {/* Message vocal */}
            <div className="border rounded-xl p-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <Mic size={16} className="inline mr-1" /> Message vocal (optionnel)
              </label>
              
              {audioUrl ? (
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                  {!isPlaying ? (
                    <button onClick={playAudio} className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center hover:bg-blue-600 transition">
                      <Play size={14} className="text-white ml-0.5" />
                    </button>
                  ) : (
                    <button onClick={pauseAudio} className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center hover:bg-blue-600 transition">
                      <Pause size={14} className="text-white" />
                    </button>
                  )}
                  <div className="flex-1">
                    <div className="h-1 bg-blue-200 rounded-full overflow-hidden">
                      <div className="w-full h-full bg-blue-500 rounded-full animate-pulse" />
                    </div>
                  </div>
                  <button onClick={() => setAudioUrl(null)} className="text-red-500 hover:text-red-600">
                    <Trash2 size={14} />
                  </button>
                  <audio ref={audioRef} src={audioUrl} className="hidden" />
                </div>
              ) : (
                <button
                  onClick={() => setShowVoiceRecorder(true)}
                  className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-[#0055a2] hover:text-[#0055a2] transition"
                >
                  <Mic size={24} className="mx-auto mb-1" />
                  <span className="text-sm">Enregistrer un message vocal</span>
                  <p className="text-xs text-gray-400 mt-1">Maximum 60 secondes</p>
                </button>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                <div className="flex items-center gap-1">
                  <Clock size={14} /> Durée estimée
                </div>
              </label>
              <input 
                type="text" 
                placeholder="Ex: 2h30, 45min, 1 semaine" 
                value={form.duree} 
                onChange={(e) => setForm({...form, duree: e.target.value})} 
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0055a2] focus:border-transparent transition-all duration-200 bg-gray-50/50"
              />
            </div>
            
            <div className="border-t border-gray-200 pt-4 mt-2">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1 h-5 bg-[#0055a2] rounded-full"></div>
                <h4 className="font-semibold text-gray-800 text-sm">Paramètres avancés</h4>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 flex items-center gap-1">
                    <Timer size={12} /> Temps total
                  </label>
                  <div className="relative">
                    <input 
                      type="number" 
                      placeholder="Minutes" 
                      value={form.tempsTotal} 
                      onChange={(e) => setForm({...form, tempsTotal: e.target.value})} 
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0055a2] focus:border-transparent transition-all duration-200 bg-gray-50/50 text-sm"
                    />
                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-gray-400">min</span>
                  </div>
                </div>
                
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 flex items-center gap-1">
                    <TrendingUp size={12} /> Tentatives max
                  </label>
                  <input 
                    type="number" 
                    placeholder="Nombre" 
                    value={form.tentativeMax} 
                    onChange={(e) => setForm({...form, tentativeMax: e.target.value})} 
                    min="1"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0055a2] focus:border-transparent transition-all duration-200 bg-gray-50/50 text-sm"
                  />
                </div>
                
                <div className="col-span-2">
                  <label className="text-xs font-medium text-gray-600 mb-1 flex items-center gap-1">
                    <Target size={12} /> Score minimum requis
                  </label>
                  <div className="relative">
                    <input 
                      type="number" 
                      placeholder="Pourcentage" 
                      value={form.scoreMin} 
                      onChange={(e) => setForm({...form, scoreMin: e.target.value})} 
                      min="0"
                      max="100"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0055a2] focus:border-transparent transition-all duration-200 bg-gray-50/50 text-sm"
                    />
                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-gray-400">%</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Score minimum pour valider l'activité (0-100%)</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex gap-3 mt-6 pt-2">
            <button onClick={handleClose} disabled={loading} className="flex-1 py-2.5 border border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 disabled:opacity-50">
              Annuler
            </button>
            <button onClick={handleSubmit} disabled={loading} className="flex-1 py-2.5 bg-gradient-to-r from-[#0055a2] to-[#003366] text-white rounded-xl font-semibold hover:shadow-lg hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Création...
                </>
              ) : (
                <>
                  {getTypeIcon(form.type)} Créer l'activité
                </>
              )}
            </button>
          </div>
        </div>
      </div>
      
      {showVoiceRecorder && (
        <VoiceRecorder
          onSave={(url, duration) => {
            setAudioUrl(url);
            setShowVoiceRecorder(false);
          }}
          onCancel={() => setShowVoiceRecorder(false)}
          maxDuration={60}
        />
      )}
      
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default AddActivityModal;