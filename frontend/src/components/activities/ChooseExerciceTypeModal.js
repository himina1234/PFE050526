// src/components/activities/ChooseExerciceTypeModal.js
import React from 'react';
import { X, FileQuestion, PenTool, CheckSquare, Code, FileText, ListChecks, ScrollText, ToggleLeft, GripHorizontal, AlignLeft, Shuffle } from 'lucide-react';

const EXERCICE_TYPES = [
  { 
    id: "qcm", 
    name: "QCM", 
    icon: <ListChecks size={24} />, 
    color: "from-purple-500 to-purple-600", 
    bg: "bg-purple-100", 
    text: "text-purple-600",
    description: "Question à choix multiples avec une seule bonne réponse"
  },
  { 
    id: "auto", 
    name: "Correction auto", 
    icon: <CheckSquare size={24} />, 
    color: "from-blue-500 to-blue-600", 
    bg: "bg-blue-100", 
    text: "text-blue-600",
    description: "Correction automatique basée sur des critères définis"
  },
  { 
    id: "manuel", 
    name: "Correction manuelle", 
    icon: <PenTool size={24} />, 
    color: "from-green-500 to-green-600", 
    bg: "bg-green-100", 
    text: "text-green-600",
    description: "Correction à faire manuellement par le formateur"
  },
  { 
    id: "exercice", 
    name: "Exercice classique", 
    icon: <FileQuestion size={24} />, 
    color: "from-orange-500 to-orange-600", 
    bg: "bg-orange-100", 
    text: "text-orange-600",
    description: "Exercice standard avec énoncé et correction"
  },
  { 
    id: "vrai_faux", 
    name: "Vrai / Faux", 
    icon: <ToggleLeft size={24} />, 
    color: "from-red-500 to-red-600", 
    bg: "bg-red-100", 
    text: "text-red-600",
    description: "L'apprenant indique si une affirmation est vraie ou fausse"
  },
  { 
    id: "drag_drop", 
    name: "Glisser-déposer", 
    icon: <GripHorizontal size={24} />, 
    color: "from-yellow-500 to-yellow-600", 
    bg: "bg-yellow-100", 
    text: "text-yellow-600",
    description: "Déplacer des éléments pour les classer ou les ordonner"
  },
  { 
    id: "texte_trous", 
    name: "Texte à trous", 
    icon: <AlignLeft size={24} />, 
    color: "from-teal-500 to-teal-600", 
    bg: "bg-teal-100", 
    text: "text-teal-600",
    description: "Compléter un texte en remplissant les mots manquants"
  },
  { 
    id: "correspondance", 
    name: "Correspondance", 
    icon: <Shuffle size={24} />, 
    color: "from-pink-500 to-pink-600", 
    bg: "bg-pink-100", 
    text: "text-pink-600",
    description: "Associer des éléments de deux colonnes entre eux"
  },
];

const ChooseExerciceTypeModal = ({ isOpen, onClose, onSelectType }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden shadow-2xl">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 px-6 py-5">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <FileText size={24} className="text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Choisir le type d'exercice</h3>
                <p className="text-white/80 text-sm mt-0.5">Sélectionnez le format de votre exercice pédagogique</p>
              </div>
            </div>
            <button 
              onClick={onClose} 
              className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-all hover:scale-110"
            >
              <X size={18} className="text-white" />
            </button>
          </div>
        </div>
        
        {/* Grille des types d'exercices */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {EXERCICE_TYPES.map((type) => (
              <button
                key={type.id}
                onClick={() => {
                  onSelectType(type);
                  onClose();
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
                    <div className="mt-2 flex items-center gap-1 text-xs text-green-600 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span>Créer un exercice</span>
                      <span>→</span>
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
            💡 Chaque type d'exercice propose des fonctionnalités spécifiques adaptées à vos objectifs pédagogiques
          </p>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ChooseExerciceTypeModal;