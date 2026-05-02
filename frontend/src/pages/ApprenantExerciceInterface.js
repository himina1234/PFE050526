// pages/ApprenantExerciceInterface.js - Version sans bouton "Refaire"
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  CheckCircle,
  Send,
  RefreshCw,
  AlertCircle,
  Clock,
  Award,
  HelpCircle,
  Loader2,
  DollarSign,
} from "lucide-react";

const ApprenantExerciceInterface = () => {
  const { formationId, activiteId, exerciceId } = useParams();
  const navigate = useNavigate();

  const [exercice, setExercice] = useState(null);
  const [activite, setActivite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [selectedOption, setSelectedOption] = useState(-1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [correction, setCorrection] = useState(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [exerciceType, setExerciceType] = useState("manuel");

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
  const getAuthToken = () => localStorage.getItem("token");

  const getCurrentUser = () => {
    try {
      const user = JSON.parse(localStorage.getItem("currentUser") || "{}");
      return user;
    } catch (e) {
      return {};
    }
  };

  const currentUser = getCurrentUser();
  const userId = currentUser?.id || currentUser?._id;

  useEffect(() => {
    loadExercice();
    checkIfAlreadySubmitted();
  }, [formationId, activiteId, exerciceId]);

  const checkIfAlreadySubmitted = () => {
    if (!userId) return;

    const savedKey = `exercice_submitted_${formationId}_${activiteId}_${exerciceId}_${userId}`;
    const submitted = localStorage.getItem(savedKey);

    if (submitted === "true") {
      setIsSubmitted(true);

      const correctionKey = `exercice_correction_${formationId}_${activiteId}_${exerciceId}_${userId}`;
      const savedCorrection = localStorage.getItem(correctionKey);
      if (savedCorrection) {
        setCorrection(JSON.parse(savedCorrection));
      }
    }
  };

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
        if (exerciceTrouve) {
          if (exerciceTrouve.validationType === "qcm") {
            setExerciceType("qcm");
          } else if (exerciceTrouve.validationType === "auto") {
            setExerciceType("calcul");
          } else {
            setExerciceType("manuel");
          }
        }
      }
    } catch (error) {
      console.error("Erreur chargement exercice:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    let hasAnswer = false;
    if (exerciceType === "qcm") {
      hasAnswer = selectedOption !== -1;
    } else {
      hasAnswer = userAnswer.trim() !== "";
    }

    if (!hasAnswer) {
      setResult({
        success: false,
        message: "Veuillez fournir une réponse avant de soumettre.",
      });
      return;
    }
    setShowConfirmation(true);
  };

  const saveToBackend = async (note, feedback) => {
    try {
      const token = getAuthToken();
      const soumissionData = {
        formationId: formationId,
        activiteId: activiteId,
        exerciceId: exerciceId,
        apprenantId: userId,
        apprenantNom:
          currentUser.nom || `${currentUser.prenom} ${currentUser.nom}`,
        reponse: exerciceType === "qcm" ? selectedOption : userAnswer,
        note: note,
        feedback: feedback,
      };

      const response = await axios.post(
        `${API_URL}/formations/soumettre`,
        soumissionData,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      return response.data.success;
    } catch (error) {
      console.error("Erreur envoi backend:", error);
      return false;
    }
  };

  const confirmSubmit = async () => {
    setShowConfirmation(false);
    setSubmitting(true);

    try {
      let note = null;
      let feedback = "";

      if (
        exerciceType === "qcm" &&
        exercice.solution?.reponseCorrecte !== undefined
      ) {
        const estCorrect = selectedOption === exercice.solution.reponseCorrecte;
        note = estCorrect ? 20 : 0;
        feedback = estCorrect ? "✅ Bonne réponse !" : "❌ Mauvaise réponse.";
      } else if (
        exerciceType === "calcul" &&
        exercice.solution?.expectedResult !== undefined
      ) {
        const resultatApprenant = parseFloat(userAnswer);
        const resultatAttendu = exercice.solution.expectedResult;
        const estCorrect =
          !isNaN(resultatApprenant) &&
          Math.abs(resultatApprenant - resultatAttendu) < 0.01;
        note = estCorrect ? 20 : 0;
        feedback = estCorrect
          ? "✅ Calcul correct !"
          : `❌ Résultat incorrect. Attendu: ${resultatAttendu}`;
      } else {
        feedback = "✅ Votre réponse a été envoyée au formateur.";
      }

      setResult({ success: true, message: feedback, note: note });
      await saveToBackend(note, feedback);

      if (userId) {
        const answerKey = `exercice_answer_${formationId}_${activiteId}_${exerciceId}_${userId}`;
        localStorage.setItem(
          answerKey,
          JSON.stringify({
            answer: exerciceType === "qcm" ? selectedOption : userAnswer,
            submittedAt: new Date().toISOString(),
            note: note,
          }),
        );

        if (note !== null) {
          const correctionKey = `exercice_correction_${formationId}_${activiteId}_${exerciceId}_${userId}`;
          localStorage.setItem(
            correctionKey,
            JSON.stringify({ note: note, feedback: feedback }),
          );
        }

        const submittedKey = `exercice_submitted_${formationId}_${activiteId}_${exerciceId}_${userId}`;
        localStorage.setItem(submittedKey, "true");
      }

      setIsSubmitted(true);
      setCorrection({ note: note, feedback: feedback });
      window.dispatchEvent(new Event("exerciceCompleted"));
    } catch (error) {
      console.error("Erreur:", error);
      setResult({ success: false, message: "Erreur lors de la soumission" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetour = () => {
    navigate(`/apprenant/formation/${formationId}`);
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
            onClick={handleRetour}
            className="mt-4 px-4 py-2 bg-[#0055a2] text-white rounded-lg"
          >
            Retour
          </button>
        </div>
      </div>
    );
  }

  // Vue après soumission
  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
        <div className="max-w-4xl mx-auto p-6">
          <button
            onClick={handleRetour}
            className="flex items-center gap-2 text-gray-600 hover:text-[#0055a2] mb-4"
          >
            <ArrowLeft size={20} /> Retour
          </button>
          <div className="bg-white rounded-2xl shadow-lg border p-6 text-center">
            <CheckCircle size={64} className="mx-auto text-green-500 mb-4" />
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
              Exercice soumis !
            </h1>
            <div className="bg-yellow-50 rounded-xl p-4 mb-4">
              <p className="text-yellow-700">
                Votre réponse a été enregistrée.
              </p>
              {correction && (
                <div className="mt-2 p-2 bg-green-100 rounded">
                  <p className="font-bold">Note: {correction.note}/20</p>
                  <p>{correction.feedback}</p>
                </div>
              )}
            </div>

            <button
              onClick={handleRetour}
              className="w-full px-6 py-2 bg-[#0055a2] text-white rounded-lg hover:bg-[#003d7a] transition-colors"
            >
              Retour à la formation
            </button>
          </div>
        </div>
      </div>
    );
  }

  const renderDonnees = () => {
    if (!exercice.donnees) return null;
    const ignoreKeys = ["champs", "formule", "options", "question"];
    const donneesUtiles = Object.entries(exercice.donnees).filter(
      ([key]) => !ignoreKeys.includes(key),
    );
    if (donneesUtiles.length === 0) return null;

    return (
      <div className="bg-gray-50 rounded-xl p-5 mb-6">
        <h3 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <DollarSign size={18} className="text-green-600" />
          Informations fournies
        </h3>
        <div className="space-y-2">
          {donneesUtiles.map(([key, value]) => (
            <div
              key={key}
              className="flex justify-between items-center p-2 bg-white rounded-lg"
            >
              <span className="text-gray-600 capitalize">
                {key.replace(/([A-Z])/g, " $1").trim()} :
              </span>
              <span className="font-bold text-gray-800">{value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-6">
          <button
            onClick={handleRetour}
            className="flex items-center gap-2 text-gray-600 hover:text-[#0055a2] mb-4"
          >
            <ArrowLeft size={20} /> Retour
          </button>
          <div className="bg-white rounded-2xl shadow-lg border p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-800 mb-2">
                  {exercice.titre}
                </h1>
                <p className="text-gray-600">{activite?.titre}</p>
              </div>
              <div className="flex items-center gap-2 text-sm bg-gray-100 px-3 py-1 rounded-full">
                <Clock size={14} /> À soumettre
                <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                  {exerciceType === "qcm"
                    ? "QCM"
                    : exerciceType === "calcul"
                      ? "Calcul"
                      : "À rédiger"}
                </span>
              </div>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 mt-4">
              <h3 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
                <HelpCircle size={18} /> Énoncé
              </h3>
              <p className="text-blue-900 whitespace-pre-wrap text-lg">
                {exercice.enonce}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">
            📝 Votre réponse
          </h2>

          {exerciceType === "calcul" && renderDonnees()}

          {exerciceType === "qcm" && exercice.donnees?.options && (
            <div className="space-y-3">
              <p className="font-medium text-gray-800">
                {exercice.donnees.question || "Choisissez la bonne réponse :"}
              </p>
              {exercice.donnees.options.map((option, idx) => (
                <label
                  key={idx}
                  className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-all ${selectedOption === idx ? "bg-blue-50 border-blue-400" : "hover:bg-gray-50"}`}
                >
                  <input
                    type="radio"
                    name="qcm"
                    checked={selectedOption === idx}
                    onChange={() => setSelectedOption(idx)}
                    className="w-5 h-5"
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          )}

          {exerciceType === "calcul" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Votre résultat :
              </label>
              <input
                type="text"
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="Saisissez votre résultat ici..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0055a2]"
              />
              <p className="text-xs text-gray-400 mt-2">
                Exemple: 15000, 480 DA, etc.
              </p>
            </div>
          )}

          {exerciceType === "manuel" && (
            <textarea
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              rows={10}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0055a2]"
              placeholder="Saisissez votre réponse ici..."
            />
          )}

          <div className="flex gap-3 mt-6 pt-4 border-t">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <RefreshCw size={18} className="animate-spin" />
              ) : (
                <Send size={18} />
              )}
              {submitting ? "Envoi..." : "Soumettre ma réponse"}
            </button>
          </div>

          <div className="mt-4 p-3 bg-blue-50 rounded-lg text-blue-700 text-sm flex items-center gap-2">
            <AlertCircle size={16} /> Attention : Vous ne pourrez soumettre
            votre réponse qu'une seule fois.
          </div>

          {result && (
            <div
              className={`mt-4 p-3 rounded-lg ${result.success ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}
            >
              {result.message}
              {result.note !== null && (
                <p className="mt-1 font-bold">Note: {result.note}/20</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal de confirmation de soumission */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl">
            <div className="p-5 border-b">
              <h3 className="text-lg font-semibold">Confirmer la soumission</h3>
            </div>
            <div className="p-5">
              <p>Souhaitez-vous vraiment soumettre votre réponse ?</p>
              <p className="text-sm text-orange-600 mt-2">
                ⚠️ Vous ne pourrez plus la modifier.
              </p>
            </div>
            <div className="p-5 border-t bg-gray-50 rounded-b-2xl flex gap-3">
              <button
                onClick={() => setShowConfirmation(false)}
                className="flex-1 py-2 bg-white border rounded-lg"
              >
                Annuler
              </button>
              <button
                onClick={confirmSubmit}
                className="flex-1 py-2 bg-green-600 text-white rounded-lg"
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprenantExerciceInterface;
