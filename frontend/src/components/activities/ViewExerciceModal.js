import React from 'react';
import { X } from 'lucide-react';

const ViewExerciceModal = ({ isOpen, onClose, exercice }) => {
  if (!isOpen || !exercice) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto p-5">
        <div className="flex justify-between mb-4">
          <h3 className="text-lg font-semibold">{exercice.titre}</h3>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        
        <div className="bg-gray-50 p-4 rounded-lg mb-3">
          <h4 className="font-semibold mb-2">📝 Énoncé</h4>
          <p className="text-gray-700 whitespace-pre-wrap">{exercice.enonce}</p>
        </div>
        
        {exercice.donnees && Object.keys(exercice.donnees).length > 0 && (
          <div className="bg-blue-50 p-4 rounded-lg mb-3">
            <h4 className="font-semibold text-blue-800 mb-2">📊 Données</h4>
            <pre className="text-xs text-blue-700 whitespace-pre-wrap">
              {JSON.stringify(exercice.donnees, null, 2)}
            </pre>
          </div>
        )}
        
        {exercice.solution && Object.keys(exercice.solution).length > 0 && (
          <div className="bg-green-50 p-4 rounded-lg mb-3">
            <h4 className="font-semibold text-green-800 mb-2">✅ Solution</h4>
            <pre className="text-xs text-green-700 whitespace-pre-wrap">
              {JSON.stringify(exercice.solution, null, 2)}
            </pre>
          </div>
        )}
        
        <button onClick={onClose} className="w-full p-2 bg-gray-600 text-white rounded">Fermer</button>
      </div>
    </div>
  );
};

export default ViewExerciceModal;