// src/components/activities/ActivitiesTab.js
import React, { useState } from 'react';
import { Plus, Activity, Eye, Edit, Trash2, Clock, CheckSquare, Code, Users, Award, Calendar, FileQuestion, PenTool, MessageSquare, Video, Mic, Wrench, Briefcase, Brain, Computer, GraduationCap } from 'lucide-react';
import ActivityCard from './ActivityCard';
import AddActivityModal from './AddActivityModal';
import AddExerciceModal from './AddExerciceModal';
import ChooseExerciceTypeModal from './ChooseExerciceTypeModal';

// Types d'activités avec leurs icônes et couleurs
const ACTIVITY_TYPES = {
  quiz: { name: "Quiz", icon: <FileQuestion size={16} />, color: "bg-purple-100 text-purple-600", bg: "bg-purple-50", border: "border-purple-200" },
  exercice: { name: "Exercice", icon: <PenTool size={16} />, color: "bg-blue-100 text-blue-600", bg: "bg-blue-50", border: "border-blue-200" },
  discussion: { name: "Discussion", icon: <MessageSquare size={16} />, color: "bg-green-100 text-green-600", bg: "bg-green-50", border: "border-green-200" },
  video: { name: "Vidéo", icon: <Video size={16} />, color: "bg-red-100 text-red-600", bg: "bg-red-50", border: "border-red-200" },
  oral: { name: "Oral", icon: <Mic size={16} />, color: "bg-pink-100 text-pink-600", bg: "bg-pink-50", border: "border-pink-200" },
  pratique: { name: "Pratique", icon: <Wrench size={16} />, color: "bg-orange-100 text-orange-600", bg: "bg-orange-50", border: "border-orange-200" },
  projet: { name: "Projet", icon: <Briefcase size={16} />, color: "bg-indigo-100 text-indigo-600", bg: "bg-indigo-50", border: "border-indigo-200" },
  analyse: { name: "Analyse", icon: <Brain size={16} />, color: "bg-teal-100 text-teal-600", bg: "bg-teal-50", border: "border-teal-200" },
  simulation: { name: "Simulation", icon: <Computer size={16} />, color: "bg-cyan-100 text-cyan-600", bg: "bg-cyan-50", border: "border-cyan-200" },
  atelier: { name: "Atelier", icon: <Wrench size={16} />, color: "bg-amber-100 text-amber-600", bg: "bg-amber-50", border: "border-amber-200" }
};

const ActivitiesTab = ({ activities, formationId, onRefresh }) => {
  const [showAddActivityModal, setShowAddActivityModal] = useState(false);
  const [showAddExerciceModal, setShowAddExerciceModal] = useState(false);
  const [showChooseTypeModal, setShowChooseTypeModal] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [selectedExerciceType, setSelectedExerciceType] = useState(null);

  const getActivityTypeInfo = (typeId) => {
    return ACTIVITY_TYPES[typeId] || ACTIVITY_TYPES.exercice;
  };

  // Fonction pour ouvrir le modal de choix du type d'exercice
  const handleAddExerciceClick = (activity) => {
    console.log("Activité sélectionnée pour ajout exercice:", activity);
    setSelectedActivity(activity);
    setShowChooseTypeModal(true);
  };

  // Fonction appelée quand un type d'exercice est sélectionné
  const handleExerciceTypeSelected = (type) => {
    setSelectedExerciceType(type);
    setShowChooseTypeModal(false);
    setShowAddExerciceModal(true);
  };

  if (activities.length === 0) {
    return (
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Activités pédagogiques</h2>
          <button onClick={() => setShowAddActivityModal(true)} className="px-4 py-2 bg-[#0055a2] text-white rounded-lg text-sm flex items-center gap-2">
            <Plus size={16} /> Nouvelle activité
          </button>
        </div>
        <div className="text-center py-12 bg-white rounded-2xl">
          <Activity size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Aucune activité</p>
          <p className="text-sm text-gray-400 mt-1">Créez votre première activité pédagogique</p>
          <button onClick={() => setShowAddActivityModal(true)} className="mt-4 px-4 py-2 bg-[#0055a2] text-white rounded-lg text-sm">Créer une activité</button>
        </div>
        <AddActivityModal isOpen={showAddActivityModal} onClose={() => setShowAddActivityModal(false)} formationId={formationId} onRefresh={onRefresh} activityType={null} />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-xl font-semibold">Activités pédagogiques</h2>
          <p className="text-sm text-gray-500 mt-1">{activities.length} activité(s) dans cette formation</p>
        </div>
        <button onClick={() => setShowAddActivityModal(true)} className="px-4 py-2 bg-[#0055a2] text-white rounded-lg text-sm flex items-center gap-2">
          <Plus size={16} /> Nouvelle activité
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {activities.map((activity) => {
          const typeInfo = getActivityTypeInfo(activity.type || "exercice");
          
          return (
            <div key={activity._id} className={`bg-white rounded-xl border ${typeInfo.border} overflow-hidden hover:shadow-lg transition-all duration-300`}>
              {/* En-tête de l'activité */}
              <div className="p-5 bg-gradient-to-r from-gray-50 to-white border-b">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 ${typeInfo.bg} rounded-xl flex items-center justify-center shadow-sm`}>
                      <div className={typeInfo.color}>{typeInfo.icon}</div>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold text-gray-800">{activity.titre}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${typeInfo.color} ${typeInfo.bg}`}>
                          {typeInfo.name}
                        </span>
                      </div>
                      {activity.description && (
                        <p className="text-gray-500 text-sm mt-1">{activity.description}</p>
                      )}
                      <div className="flex gap-3 mt-2">
                        {activity.duree && (
                          <span className="inline-flex items-center text-xs text-gray-400">
                            <Clock size={12} className="mr-1" /> {activity.duree}
                          </span>
                        )}
                        {activity.exercices && activity.exercices.length > 0 && (
                          <span className="inline-flex items-center text-xs text-gray-400">
                            <FileQuestion size={12} className="mr-1" /> {activity.exercices.length} exercice(s)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* Actions */}
                  <div className="flex gap-2">
                    <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition">
                      <Eye size={16} />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition">
                      <Edit size={16} />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Section Exercices */}
              <div className="p-5">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-semibold text-gray-700 flex items-center gap-2">
                    <CheckSquare size={16} className="text-green-600" />
                    Exercices associés
                    <span className="text-sm text-gray-400">({activity.exercices?.length || 0})</span>
                  </h4>
                  <button
                    onClick={() => handleAddExerciceClick(activity)}
                    className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs flex items-center gap-1 hover:bg-green-700 transition-colors"
                  >
                    <Plus size={12} /> Ajouter un exercice
                  </button>
                </div>

                {!activity.exercices || activity.exercices.length === 0 ? (
                  <div className="text-center py-6 bg-gray-50 rounded-lg">
                    <Code size={28} className="mx-auto text-gray-300 mb-2" />
                    <p className="text-sm text-gray-400">Aucun exercice dans cette activité</p>
                    <button
                      onClick={() => handleAddExerciceClick(activity)}
                      className="mt-2 text-sm text-green-600 hover:text-green-700"
                    >
                      + Ajouter un premier exercice
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activity.exercices.map((exercice, idx) => (
                      <div key={exercice._id} className="border rounded-lg p-3 hover:bg-gray-50 transition-colors">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <span className="w-5 h-5 bg-gray-200 rounded-full flex items-center justify-center text-xs font-bold text-gray-600">
                                {idx + 1}
                              </span>
                              <h5 className="font-medium text-gray-800">{exercice.titre}</h5>
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                                {exercice.validationType === "qcm" && "QCM"}
                                {exercice.validationType === "auto" && "Auto"}
                                {exercice.validationType === "manuel" && "Manuel"}
                              </span>
                            </div>
                            <p className="text-sm text-gray-500 line-clamp-2">
                              {exercice.enonce?.substring(0, 100)}...
                            </p>
                          </div>
                          <div className="flex gap-1">
                            <button className="p-1 text-gray-400 hover:text-gray-600" title="Voir">
                              <Eye size={14} />
                            </button>
                            <button className="p-1 text-gray-400 hover:text-yellow-600" title="Modifier">
                              <Edit size={14} />
                            </button>
                            <button className="p-1 text-gray-400 hover:text-red-500" title="Supprimer">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modals */}
      <AddActivityModal 
        isOpen={showAddActivityModal} 
        onClose={() => setShowAddActivityModal(false)} 
        formationId={formationId} 
        onRefresh={onRefresh} 
        activityType={null}
      />
      
      {/* Modal de choix du type d'exercice */}
      <ChooseExerciceTypeModal 
        isOpen={showChooseTypeModal} 
        onClose={() => setShowChooseTypeModal(false)} 
        onSelectType={handleExerciceTypeSelected}
      />
      
      {/* Modal d'ajout d'exercice - Vérifie que selectedActivity n'est pas null */}
      <AddExerciceModal 
        isOpen={showAddExerciceModal} 
        onClose={() => {
          setShowAddExerciceModal(false);
          setSelectedExerciceType(null);
          setSelectedActivity(null);
        }} 
        formationId={formationId} 
        activity={selectedActivity} 
        onRefresh={onRefresh} 
        exerciceType={selectedExerciceType}
      />
    </div>
  );
};

export default ActivitiesTab;