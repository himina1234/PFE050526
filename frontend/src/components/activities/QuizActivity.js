// src/components/activities/QuizActivity.js
import React, { useState, useEffect } from 'react';
import { 
  Plus, Trash2, Save, X, CheckCircle, RefreshCw, FileQuestion 
} from 'lucide-react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const QuizActivity = ({ activity, formationId, onRefresh }) => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [newQuestion, setNewQuestion] = useState({ 
    text: '', 
    options: [{ text: '', isCorrect: false }] 
  });

  // Charger les questions du quiz au chargement
  useEffect(() => {
    loadQuestions();
  }, [activity._id]);

  const loadQuestions = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      console.log("Chargement des questions pour l'activité:", activity._id);
      
      const response = await axios.get(
        `${API_URL}/formations/${formationId}/activites/${activity._id}/questions`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      console.log("Réponse chargement questions:", response.data);
      
      if (response.data.success) {
        setQuestions(response.data.data || []);
      } else {
        setQuestions([]);
      }
    } catch (error) {
      console.error("Erreur chargement questions:", error);
      // Si l'API n'existe pas encore, essayer de récupérer depuis activity.questions
      if (activity.questions && activity.questions.length > 0) {
        setQuestions(activity.questions);
      } else {
        setQuestions([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const addQuestion = async () => {
    if (!newQuestion.text.trim()) {
      alert("Veuillez saisir une question");
      return;
    }
    
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}/formations/${formationId}/activites/${activity._id}/questions`,
        newQuestion,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        setQuestions([...questions, response.data.data]);
        setNewQuestion({ text: '', options: [{ text: '', isCorrect: false }] });
        setEditing(false);
        if (onRefresh) onRefresh();
      }
    } catch (error) {
      console.error("Erreur ajout question:", error);
      alert("Erreur lors de l'ajout de la question");
    }
  };

  const deleteQuestion = async (questionId) => {
    if (!window.confirm("Supprimer cette question ?")) return;
    
    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `${API_URL}/formations/${formationId}/activites/${activity._id}/questions/${questionId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setQuestions(questions.filter(q => q._id !== questionId));
      if (onRefresh) onRefresh();
    } catch (error) {
      console.error("Erreur suppression question:", error);
      alert("Erreur lors de la suppression");
    }
  };

  const addOption = () => {
    setNewQuestion({
      ...newQuestion,
      options: [...newQuestion.options, { text: '', isCorrect: false }]
    });
  };

  const updateOption = (index, field, value) => {
    const updatedOptions = [...newQuestion.options];
    if (field === 'isCorrect') {
      // Une seule bonne réponse possible
      updatedOptions.forEach((opt, i) => {
        opt.isCorrect = (i === index);
      });
    } else {
      updatedOptions[index][field] = value;
    }
    setNewQuestion({ ...newQuestion, options: updatedOptions });
  };

  const removeOption = (index) => {
    const updatedOptions = newQuestion.options.filter((_, i) => i !== index);
    setNewQuestion({ ...newQuestion, options: updatedOptions });
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <RefreshCw size={24} className="mx-auto text-gray-400 animate-spin" />
        <p className="text-sm text-gray-500 mt-2">Chargement des questions...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h4 className="font-semibold text-gray-800">Questions du Quiz</h4>
          <p className="text-xs text-gray-500">{questions.length} question(s)</p>
        </div>
        <button 
          onClick={() => setEditing(!editing)} 
          className="px-3 py-1.5 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-1"
        >
          <Plus size={14} /> {editing ? "Annuler" : "Ajouter"}
        </button>
      </div>

      {/* Formulaire d'ajout */}
      {editing && (
        <div className="bg-white rounded-lg border border-purple-200 p-4 space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Question</label>
            <input
              type="text"
              placeholder="Ex: Qu'est-ce que React ?"
              value={newQuestion.text}
              onChange={(e) => setNewQuestion({...newQuestion, text: e.target.value})}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
            />
          </div>
          
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Options</label>
            {newQuestion.options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2 mb-2">
                <input
                  type="radio"
                  checked={opt.isCorrect}
                  onChange={() => updateOption(idx, 'isCorrect', true)}
                  className="w-4 h-4 text-green-600"
                />
                <input
                  type="text"
                  placeholder={`Option ${idx + 1}`}
                  value={opt.text}
                  onChange={(e) => updateOption(idx, 'text', e.target.value)}
                  className="flex-1 p-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm"
                />
                {newQuestion.options.length > 1 && (
                  <button 
                    onClick={() => removeOption(idx)}
                    className="p-1 text-red-500 hover:bg-red-50 rounded"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
            <button 
              onClick={addOption}
              className="text-sm text-purple-600 hover:text-purple-700 flex items-center gap-1 mt-1"
            >
              <Plus size={12} /> Ajouter une option
            </button>
          </div>
          
          <div className="flex gap-2 pt-2">
            <button 
              onClick={addQuestion} 
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 text-sm"
            >
              <Save size={14} /> Enregistrer la question
            </button>
          </div>
        </div>
      )}

      {/* Liste des questions */}
      {questions.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-lg border">
          <FileQuestion size={40} className="mx-auto text-gray-300 mb-2" />
          <p className="text-gray-500">Aucune question dans ce quiz</p>
          <p className="text-sm text-gray-400 mt-1">Cliquez sur "Ajouter" pour créer votre première question</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {questions.map((q, idx) => (
            <div key={q._id || idx} className="bg-white rounded-lg border border-gray-200 p-3 hover:shadow-sm transition-shadow">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center text-xs font-bold text-purple-600">
                      {idx + 1}
                    </span>
                    <p className="font-medium text-gray-800">{q.text}</p>
                  </div>
                  
                  {q.options && q.options.length > 0 && (
                    <div className="ml-8 space-y-1">
                      {q.options.map((opt, optIdx) => (
                        <div key={optIdx} className="flex items-center gap-2 text-sm">
                          <input 
                            type="radio" 
                            name={`question-${q._id}`} 
                            disabled 
                            className="w-3 h-3"
                            defaultChecked={opt.isCorrect}
                          />
                          <span className={opt.isCorrect ? "text-green-600 font-medium" : "text-gray-600"}>
                            {opt.text}
                          </span>
                          {opt.isCorrect && <CheckCircle size={12} className="text-green-500" />}
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {q.points && (
                    <p className="text-xs text-amber-600 mt-2 ml-8">⭐ {q.points} points</p>
                  )}
                </div>
                <button 
                  onClick={() => deleteQuestion(q._id)} 
                  className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default QuizActivity;