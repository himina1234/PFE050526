// src/components/activities/ActivityCard.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Trash2, Eye, Edit, Clock, FileQuestion, Calendar, Users,
  ChevronDown, ChevronRight, Video, Code, CheckCircle,
  AlertCircle, X, Plus, MessageSquare, Mic, Wrench, Briefcase, 
  Brain, Computer, Star, Play, PenTool, ListChecks, FileText
} from 'lucide-react';

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const ActivityCard = ({ activity, formationId, onActivityDeleted }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [exercices, setExercices] = useState([]);
  const [loadingExercices, setLoadingExercices] = useState(false);
  const [deletingExerciceId, setDeletingExerciceId] = useState(null);
  const [viewingExercice, setViewingExercice] = useState(null);

  // Charger les exercices quand on expand l'activité
  useEffect(() => {
    if (expanded) {
      loadExercices();
    }
  }, [expanded]);

  const loadExercices = async () => {
    setLoadingExercices(true);
    try {
      const token = localStorage.getItem("token");
      console.log("Chargement des exercices pour:", activity._id);
      
      const response = await axios.get(
        `${API_URL}/formations/${formationId}/activites/${activity._id}/exercices`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      console.log("Réponse exercices:", response.data);
      
      if (response.data.success) {
        setExercices(response.data.data || []);
      } else {
        setExercices([]);
      }
    } catch (error) {
      console.error("Erreur chargement exercices:", error);
      setExercices([]);
    } finally {
      setLoadingExercices(false);
    }
  };

  // Supprimer un exercice
  const handleDeleteExercice = async (exerciceId) => {
    if (!window.confirm("Supprimer cet exercice ?")) return;
    
    setDeletingExerciceId(exerciceId);
    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `${API_URL}/formations/${formationId}/activites/${activity._id}/exercices/${exerciceId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await loadExercices();
      if (onActivityDeleted) onActivityDeleted();
    } catch (error) {
      console.error("Erreur suppression exercice:", error);
      setErrorMessage("Erreur lors de la suppression");
      setTimeout(() => setErrorMessage(null), 3000);
    } finally {
      setDeletingExerciceId(null);
    }
  };

  const handleDeleteActivity = async () => {
    setIsDeleting(true);
    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `${API_URL}/formations/${formationId}/activites/${activity._id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setShowConfirm(false);
      onActivityDeleted();
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Erreur lors de la suppression");
      setTimeout(() => setErrorMessage(null), 5000);
    } finally {
      setIsDeleting(false);
    }
  };

  // Afficher le contenu détaillé d'un exercice
  const ExerciceDetailModal = ({ exercice, onClose }) => {
    if (!exercice) return null;
    
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-800">{exercice.titre}</h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X size={20} />
            </button>
          </div>
          
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Énoncé</h4>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-700 whitespace-pre-wrap">{exercice.enonce}</p>
              </div>
            </div>
            
            {(exercice.type === 'qcm' || exercice.validationType === 'qcm') && exercice.questions && (
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Questions</h4>
                {exercice.questions.map((q, idx) => (
                  <div key={idx} className="bg-purple-50 rounded-lg p-4 mb-3">
                    <p className="font-medium">{idx + 1}. {q.text}</p>
                    <div className="ml-4 mt-2 space-y-1">
                      {q.options.map((opt, optIdx) => (
                        <div key={optIdx} className="flex items-center gap-2">
                          <input type="radio" disabled checked={opt.isCorrect} />
                          <span className={opt.isCorrect ? "text-green-600 font-medium" : "text-gray-600"}>
                            {opt.text}
                          </span>
                          {opt.isCorrect && <CheckCircle size={14} className="text-green-500" />}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {exercice.correction && (
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Correction</h4>
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-gray-700 whitespace-pre-wrap">{exercice.correction}</p>
                </div>
              </div>
            )}
          </div>
          
          <div className="flex gap-3 mt-6">
            <button onClick={onClose} className="flex-1 py-2 bg-blue-600 text-white rounded-lg">Fermer</button>
          </div>
        </div>
      </div>
    );
  };

  // Types d'activités
  const getActivityTypeInfo = () => {
    const types = {
      quiz: { icon: <FileQuestion size={18} />, color: "bg-purple-100", textColor: "text-purple-600", label: "Quiz" },
      discussion: { icon: <MessageSquare size={18} />, color: "bg-green-100", textColor: "text-green-600", label: "Discussion" },
      video: { icon: <Video size={18} />, color: "bg-red-100", textColor: "text-red-600", label: "Vidéo" },
      oral: { icon: <Mic size={18} />, color: "bg-pink-100", textColor: "text-pink-600", label: "Oral" },
      pratique: { icon: <Wrench size={18} />, color: "bg-orange-100", textColor: "text-orange-600", label: "Pratique" },
      projet: { icon: <Briefcase size={18} />, color: "bg-indigo-100", textColor: "text-indigo-600", label: "Projet" },
      analyse: { icon: <Brain size={18} />, color: "bg-teal-100", textColor: "text-teal-600", label: "Analyse" },
      simulation: { icon: <Computer size={18} />, color: "bg-cyan-100", textColor: "text-cyan-600", label: "Simulation" },
      atelier: { icon: <Wrench size={18} />, color: "bg-amber-100", textColor: "text-amber-600", label: "Atelier" }
    };
    return types[activity.type] || { icon: <FileText size={18} />, color: "bg-gray-100", textColor: "text-gray-600", label: "Activité" };
  };

  const getExerciceTypeLabel = (exercice) => {
    if (exercice.type === 'qcm' || exercice.validationType === 'qcm') return "QCM";
    if (exercice.validationType === 'auto') return "Auto";
    if (exercice.validationType === 'manuel') return "Manuel";
    return "Exercice";
  };

  const getExerciceTypeColor = (exercice) => {
    if (exercice.type === 'qcm' || exercice.validationType === 'qcm') return "bg-purple-100 text-purple-700";
    if (exercice.validationType === 'auto') return "bg-blue-100 text-blue-700";
    if (exercice.validationType === 'manuel') return "bg-green-100 text-green-700";
    return "bg-gray-100 text-gray-700";
  };

  const typeInfo = getActivityTypeInfo();

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
        {errorMessage && (
          <div className="m-3 p-2 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-xs">
            <AlertCircle size={14} /> {errorMessage}
            <button onClick={() => setErrorMessage(null)} className="ml-auto"><X size={12} /></button>
          </div>
        )}

        {/* En-tête de l'activité */}
        <div 
          className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${typeInfo.color}`}
          onClick={() => setExpanded(!expanded)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 flex-1">
              <div className={`w-10 h-10 rounded-lg bg-white flex items-center justify-center shadow-sm ${typeInfo.textColor}`}>
                {typeInfo.icon}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-gray-800">{activity.titre || "Sans titre"}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${typeInfo.color} ${typeInfo.textColor}`}>
                    {typeInfo.label}
                  </span>
                  {exercices.length > 0 && !expanded && (
                    <span className="text-xs text-gray-500">({exercices.length} exo)</span>
                  )}
                </div>
                {activity.description && (
                  <p className="text-sm text-gray-500 mt-1 line-clamp-1">{activity.description}</p>
                )}
                <div className="flex gap-3 mt-2 text-xs text-gray-400">
                  {activity.duree && (
                    <span className="flex items-center gap-1"><Clock size={12} /> {activity.duree}</span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={(e) => { e.stopPropagation(); setShowConfirm(true); }}
                className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
              >
                <Trash2 size={18} />
              </button>
              {expanded ? <ChevronDown size={20} className="text-gray-400" /> : <ChevronRight size={20} className="text-gray-400" />}
            </div>
          </div>
        </div>

        {/* Confirmation suppression activité */}
        {showConfirm && (
          <div className="p-3 bg-red-50 border-t border-red-200 flex items-center justify-between">
            <span className="text-sm text-red-700">Supprimer cette activité ?</span>
            <div className="flex gap-2">
              <button onClick={handleDeleteActivity} disabled={isDeleting} className="px-3 py-1 bg-red-600 text-white rounded-lg text-xs">
                {isDeleting ? "..." : "Oui"}
              </button>
              <button onClick={() => setShowConfirm(false)} className="px-3 py-1 bg-gray-300 rounded-lg text-xs">Non</button>
            </div>
          </div>
        )}

        {/* Contenu expandé - Liste des exercices */}
        {expanded && !showConfirm && (
          <div className="border-t border-gray-100 p-4 bg-gray-50">
            <h4 className="font-semibold text-gray-700 flex items-center gap-2 mb-3">
              <ListChecks size={16} />
              Exercices ({exercices.length})
            </h4>

            {loadingExercices ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-sm text-gray-500 mt-2">Chargement...</p>
              </div>
            ) : exercices.length === 0 ? (
              <div className="text-center py-8 bg-white rounded-lg">
                <Code size={32} className="mx-auto text-gray-300 mb-2" />
                <p className="text-sm text-gray-500">Aucun exercice</p>
                <p className="text-xs text-gray-400 mt-1">Ajoutez un exercice avec le bouton "+"</p>
              </div>
            ) : (
              <div className="space-y-3">
                {exercices.map((exercice, idx) => (
                  <div key={exercice._id} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <div className="p-3 bg-gray-50 border-b flex justify-between items-center flex-wrap gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-bold text-blue-600">
                          {idx + 1}
                        </span>
                        <h5 className="font-medium text-gray-800">{exercice.titre || "Sans titre"}</h5>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${getExerciceTypeColor(exercice)}`}>
                          {getExerciceTypeLabel(exercice)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setViewingExercice(exercice)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                          title="Voir le contenu"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteExercice(exercice._id)}
                          disabled={deletingExerciceId === exercice._id}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50"
                          title="Supprimer"
                        >
                          {deletingExerciceId === exercice._id ? (
                            <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <Trash2 size={14} />
                          )}
                        </button>
                      </div>
                    </div>
                    <div className="p-3">
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {exercice.enonce?.substring(0, 150)}...
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal de détail d'exercice */}
      {viewingExercice && (
        <ExerciceDetailModal 
          exercice={viewingExercice} 
          onClose={() => setViewingExercice(null)} 
        />
      )}
    </>
  );
};

export default ActivityCard;