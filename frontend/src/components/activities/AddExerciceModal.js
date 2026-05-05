// src/components/activities/AddExerciceModal.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X, Plus, Trash2, CheckCircle } from 'lucide-react';
import { getAuthToken, API_URL } from '../../services/api';

const AddExerciceModal = ({ isOpen, onClose, formationId, activity, onRefresh, exerciceType }) => {
  const [form, setForm] = useState({
    titre: "",
    enonce: "",
    validationType: exerciceType?.id || "qcm",
    question: "",
    options: ["", "", "", ""],
    reponseCorrecte: 0,
    criteres: "",
    bareme: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (exerciceType) {
      setForm(prev => ({ ...prev, validationType: exerciceType.id }));
    }
  }, [exerciceType]);

  const addOption = () => {
    setForm({ ...form, options: [...form.options, ""] });
  };

  const updateOption = (index, value) => {
    const newOptions = [...form.options];
    newOptions[index] = value;
    setForm({ ...form, options: newOptions });
  };

  const removeOption = (index) => {
    const newOptions = form.options.filter((_, i) => i !== index);
    setForm({ ...form, options: newOptions });
    if (form.reponseCorrecte >= newOptions.length) {
      setForm({ ...form, reponseCorrecte: newOptions.length - 1 });
    }
  };

  const handleSubmit = async () => {
    if (!activity || !activity._id) {
      console.error("❌ Activity est null ou invalide", activity);
      alert("Erreur: Aucune activité sélectionnée");
      return;
    }

    if (!form.titre || !form.enonce) {
      alert("Veuillez remplir le titre et l'énoncé");
      return;
    }

    setLoading(true);

    let exerciceData = {
      titre: form.titre,
      enonce: form.enonce,
      validationType: form.validationType,
    };

    if (form.validationType === "qcm") {
      if (!form.question || form.options.some(opt => !opt.trim())) {
        alert("Veuillez remplir la question et toutes les options");
        setLoading(false);
        return;
      }
      exerciceData.donnees = { 
        question: form.question, 
        options: form.options.filter(opt => opt.trim()) 
      };
      exerciceData.solution = { reponseCorrecte: form.reponseCorrecte };
    } else if (form.validationType === "auto") {
      if (!form.criteres) {
        alert("Veuillez définir les critères de correction");
        setLoading(false);
        return;
      }
      exerciceData.donnees = {};
      exerciceData.solution = { 
        criteres: form.criteres, 
        bareme: form.bareme 
      };
    } else if (form.validationType === "manuel") {
      exerciceData.donnees = {};
      exerciceData.solution = { 
        criteres: form.criteres, 
        bareme: form.bareme 
      };
    } else {
      exerciceData.donnees = {};
      exerciceData.solution = { correction: "" };
    }

    try {
      const token = getAuthToken();
      console.log("📤 Envoi pour activité:", activity._id);
      
      const response = await axios.post(
        `${API_URL}/formations/${formationId}/activites/${activity._id}/exercices`,
        exerciceData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        alert("✅ Exercice créé avec succès !");
        onRefresh();
        onClose();
        setForm({
          titre: "",
          enonce: "",
          validationType: "qcm",
          question: "",
          options: ["", "", "", ""],
          reponseCorrecte: 0,
          criteres: "",
          bareme: "",
        });
      } else {
        alert(response.data.message || "Erreur lors de la création");
      }
    } catch (error) {
      console.error("❌ Erreur:", error);
      alert(error.response?.data?.message || "Erreur lors de la création");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex justify-between items-center mb-5 sticky top-0 bg-white pb-3 border-b">
          <div>
            <h3 className="text-xl font-bold text-gray-800">
              {exerciceType?.name || "Nouvel exercice"}
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Activité: <span className="font-semibold text-green-600">{activity?.titre || "..."}</span>
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Titre *</label>
            <input
              type="text"
              placeholder="Ex: Les bases de React"
              value={form.titre}
              onChange={(e) => setForm({...form, titre: e.target.value})}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Énoncé *</label>
            <textarea
              placeholder="Décrivez l'exercice..."
              value={form.enonce}
              onChange={(e) => setForm({...form, enonce: e.target.value})}
              rows="4"
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
            />
          </div>

          {form.validationType === "qcm" && (
            <>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Question *</label>
                <input
                  type="text"
                  placeholder="Quelle est la bonne réponse ?"
                  value={form.question}
                  onChange={(e) => setForm({...form, question: e.target.value})}
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">Options *</label>
                <div className="space-y-2">
                  {form.options.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="reponseCorrecte"
                        checked={form.reponseCorrecte === idx}
                        onChange={() => setForm({...form, reponseCorrecte: idx})}
                        className="w-4 h-4 text-green-600"
                      />
                      <input
                        type="text"
                        placeholder={`Option ${idx + 1}`}
                        value={opt}
                        onChange={(e) => updateOption(idx, e.target.value)}
                        className="flex-1 p-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                      />
                      {form.options.length > 2 && (
                        <button onClick={() => removeOption(idx)} className="p-1 text-red-500 hover:bg-red-50 rounded">
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button onClick={addOption} className="mt-2 text-sm text-green-600 flex items-center gap-1">
                  <Plus size={14} /> Ajouter une option
                </button>
                <p className="text-xs text-gray-400 mt-2">Le bouton radio indique la bonne réponse</p>
              </div>
            </>
          )}

          {(form.validationType === "auto" || form.validationType === "manuel") && (
            <>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Critères de correction</label>
                <textarea
                  placeholder="Définissez les critères pour évaluer cet exercice..."
                  value={form.criteres}
                  onChange={(e) => setForm({...form, criteres: e.target.value})}
                  rows="3"
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Barème</label>
                <input
                  type="text"
                  placeholder="Ex: 10 points"
                  value={form.bareme}
                  onChange={(e) => setForm({...form, bareme: e.target.value})}
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                />
              </div>
            </>
          )}

          <div className="flex gap-3 pt-4">
            <button onClick={onClose} className="flex-1 py-3 border rounded-lg text-gray-700 hover:bg-gray-50">
              Annuler
            </button>
            <button onClick={handleSubmit} disabled={loading} className="flex-1 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "Créer l'exercice"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddExerciceModal;