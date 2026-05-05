import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X } from 'lucide-react';
import { getAuthToken, API_URL } from '../../services/api';

const EditExerciceModal = ({ isOpen, onClose, formationId, activity, exercice, onExerciceUpdated }) => {
  const [form, setForm] = useState({
    titre: "",
    enonce: "",
    validationType: "auto",
    question: "",
    options: ["Option 1", "Option 2", "Option 3", "Option 4"],
    reponseCorrecte: 0,
    criteres: "",
    bareme: "",
  });

  useEffect(() => {
    if (exercice) {
      setForm({
        titre: exercice.titre || "",
        enonce: exercice.enonce || "",
        validationType: exercice.validationType || "auto",
        question: exercice.donnees?.question || "",
        options: exercice.donnees?.options || ["Option 1", "Option 2", "Option 3", "Option 4"],
        reponseCorrecte: exercice.solution?.reponseCorrecte || 0,
        criteres: exercice.solution?.criteres || "",
        bareme: exercice.solution?.bareme || "",
      });
    }
  }, [exercice]);

  const handleSubmit = async () => {
    if (!form.titre || !form.enonce) {
      alert("Veuillez remplir le titre et l'énoncé");
      return;
    }

    let exerciceData = {
      titre: form.titre,
      enonce: form.enonce,
      validationType: form.validationType,
    };

    if (form.validationType === "qcm") {
      exerciceData.donnees = { question: form.question, options: form.options };
      exerciceData.solution = { reponseCorrecte: form.reponseCorrecte };
    } else if (form.validationType === "manuel") {
      exerciceData.donnees = {};
      exerciceData.solution = { criteres: form.criteres, bareme: form.bareme };
    }

    try {
      const token = getAuthToken();
      await axios.put(
        `${API_URL}/formations/${formationId}/activites/${activity._id}/exercices/${exercice._id}`,
        exerciceData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      onExerciceUpdated();
      onClose();
    } catch (error) {
      console.error("Erreur:", error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-5">
        <div className="flex justify-between mb-4">
          <h3 className="text-lg font-semibold">Modifier l'exercice</h3>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        
        <input
          type="text"
          placeholder="Titre"
          value={form.titre}
          onChange={(e) => setForm({...form, titre: e.target.value})}
          className="w-full p-2 border rounded mb-3"
        />
        
        <textarea
          placeholder="Énoncé"
          value={form.enonce}
          onChange={(e) => setForm({...form, enonce: e.target.value})}
          rows="4"
          className="w-full p-2 border rounded mb-3"
        />
        
        <div className="flex gap-2 mt-3">
          <button onClick={onClose} className="flex-1 p-2 border rounded">Annuler</button>
          <button onClick={handleSubmit} className="flex-1 p-2 bg-yellow-600 text-white rounded">Enregistrer</button>
        </div>
      </div>
    </div>
  );
};

export default EditExerciceModal;