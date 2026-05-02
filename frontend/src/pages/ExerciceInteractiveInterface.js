// pages/ExerciceInteractiveInterface.js
import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  Eye,
  FileText,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import axios from "axios";

const ExerciceInteractiveInterface = () => {
  const { formationId, activiteId, exerciceId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [exercice, setExercice] = useState(null);
  const [activite, setActivite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [readonly, setReadonly] = useState(true);

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
  const getAuthToken = () => localStorage.getItem("token");

  useEffect(() => {
    // Vérifier si c'est en mode lecture seule
    if (location.state?.readonly) {
      setReadonly(true);
    }
    loadExercice();
  }, [formationId, activiteId, exerciceId]);

  const loadExercice = async () => {
    setLoading(true);
    try {
      const token = getAuthToken();
      const response = await axios.get(
        `${API_URL}/formations/${formationId}/activites/${activiteId}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.data.success) {
        setActivite(response.data.data);
        const exerciceTrouve = response.data.data.exercices.find(
          (ex) => ex._id === exerciceId,
        );
        setExercice(exerciceTrouve);
      }
    } catch (error) {
      console.error("Erreur chargement exercice:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!exercice) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle size={48} className="mx-auto text-red-500 mb-4" />
          <p className="text-gray-600">Exercice non trouvé</p>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 px-4 py-2 bg-[#0055a2] text-white rounded-lg"
          >
            Retour
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-6">
        {/* En-tête */}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 hover:text-[#0055a2] mb-4 transition-colors"
          >
            <ArrowLeft size={20} />
            Retour
          </button>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <h1 className="text-2xl font-bold text-gray-800">
                    {exercice.titre}
                  </h1>
                  <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                    {exercice.type === "pratique"
                      ? "🎮 Pratique"
                      : "📝 Théorique"}
                  </span>
                  {readonly && (
                    <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full flex items-center gap-1">
                      <Eye size={12} />
                      Mode aperçu
                    </span>
                  )}
                </div>
                <p className="text-gray-500">
                  {activite?.titre} -{" "}
                  {exercice.description || "Exercice pratique"}
                </p>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 mt-4">
              <h3 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
                <FileText size={18} />
                Énoncé
              </h3>
              <p className="text-blue-900 whitespace-pre-wrap">
                {exercice.enonce}
              </p>
            </div>
          </div>
        </div>

        {/* Aperçu de l'exercice */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Eye size={20} className="text-[#0055a2]" />
            Aperçu de l'exercice
          </h2>

          {exercice.type === "pratique" && (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="font-medium text-gray-700 mb-2">
                  📊 Données de test
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white rounded-lg p-3">
                    <span className="text-xs text-gray-500">Compte</span>
                    <p className="font-mono font-bold">
                      {exercice.donnees?.compte || "123456"}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-3">
                    <span className="text-xs text-gray-500">Montant</span>
                    <p className="font-bold text-green-600">
                      {exercice.donnees?.montant || 10000} DA
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-3">
                    <span className="text-xs text-gray-500">Ancien solde</span>
                    <p className="font-bold">
                      {exercice.donnees?.ancienSolde || 5000} DA
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-3 border-2 border-[#0055a2]">
                    <span className="text-xs text-gray-500">
                      Solution attendue
                    </span>
                    <p className="font-bold text-[#0055a2]">
                      {exercice.solution?.nouveauSolde || 15000} DA
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {exercice.type === "theorique" && exercice.donnees?.options && (
            <div className="bg-purple-50 rounded-xl p-4">
              <h3 className="font-semibold text-purple-800 mb-3">Question</h3>
              <p className="text-gray-800 mb-4">{exercice.donnees.question}</p>
              <div className="space-y-2">
                {exercice.donnees.options.map((option, idx) => (
                  <div
                    key={idx}
                    className={`p-2 rounded ${idx === exercice.solution?.reponseCorrecte - 1 ? "bg-green-100 border border-green-300" : "bg-white border border-gray-200"}`}
                  >
                    {idx + 1}. {option}{" "}
                    {idx === exercice.solution?.reponseCorrecte - 1 &&
                      "✓ (Bonne réponse)"}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 p-4 bg-yellow-50 rounded-xl text-center">
            <p className="text-sm text-yellow-700">
              ⚠️ Mode aperçu - Les réponses ne sont pas enregistrées
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExerciceInteractiveInterface;
