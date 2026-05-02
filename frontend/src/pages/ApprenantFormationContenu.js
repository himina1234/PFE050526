// frontend/src/pages/ApprenantFormationContenu.js - Version avec progression corrigée
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Calendar,
  CheckCircle,
  Target,
  FileText,
  Video,
  Link as LinkIcon,
  Download,
  Play,
  ChevronRight,
  Award,
  Send,
  AlertCircle,
  Loader2,
  Trophy,
  Eye,
  ExternalLink,
  MessageSquare,
  Star,
  RefreshCw,
  Activity,
  Code,
  Terminal,
  CheckSquare,
} from "lucide-react";

const ApprenantFormationContenu = () => {
  const { formationId } = useParams();
  const navigate = useNavigate();
  const [formation, setFormation] = useState(null);
  const [activites, setActivites] = useState([]);
  const [ressources, setRessources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedActivite, setSelectedActivite] = useState(null);
  const [activitesCompleted, setActivitesCompleted] = useState({});
  const [formationCompleted, setFormationCompleted] = useState(false);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState(null);
  const [currentProgress, setCurrentProgress] = useState(0);
  const [soumissionsActivites, setSoumissionsActivites] = useState({});

  const [coursVu, setCoursVu] = useState(false);
  const [viewMode, setViewMode] = useState(false);

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
  const getAuthToken = () => localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("currentUser") || "{}");
  const userId = user?.id || user?._id;
  const userNom = `${user?.prenom || ""} ${user?.nom || ""}`.trim();

  // Recalculer la progression à chaque changement
  useEffect(() => {
    if (activites.length > 0) {
      const completedCount = activites.filter(
        (a) => activitesCompleted[a._id],
      ).length;
      const progress = Math.round((completedCount / activites.length) * 100);
      setCurrentProgress(progress);
    }
  }, [activites, activitesCompleted]);

  const areAllExercicesCompletedForActivite = useCallback(
    (activite) => {
      if (!activite.exercices || activite.exercices.length === 0) return true;
      return activite.exercices.every((exercice) => {
        const key = `exercice_submitted_${formationId}_${activite._id}_${exercice._id}_${userId}`;
        return localStorage.getItem(key) === "true";
      });
    },
    [formationId, userId],
  );

  const getAllExercicesAnswers = (activite) => {
    const answers = [];
    if (activite.exercices) {
      activite.exercices.forEach((exercice) => {
        const answerKey = `exercice_answer_${formationId}_${activite._id}_${exercice._id}_${userId}`;
        const savedAnswer = localStorage.getItem(answerKey);
        if (savedAnswer) {
          try {
            const answerData = JSON.parse(savedAnswer);
            answers.push({
              exerciceId: exercice._id,
              exerciceTitre: exercice.titre,
              reponse: answerData.answer,
              note: answerData.note || null,
              submittedAt: answerData.submittedAt || new Date().toISOString(),
            });
          } catch (e) {
            console.error("Erreur parsing réponse:", e);
          }
        }
      });
    }
    return answers;
  };

  const fetchSoumissionsActivites = async () => {
    try {
      const token = getAuthToken();
      // ✅ CORRECTION : Utiliser la bonne route
      const response = await axios.get(
        `${API_URL}/formations/${formationId}/soumissions-activites/apprenant/${userId}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.data.success) {
        const soumissionsMap = {};
        response.data.data.forEach((soumission) => {
          soumissionsMap[soumission.activiteId] = soumission;
        });
        setSoumissionsActivites(soumissionsMap);
        return soumissionsMap;
      }
    } catch (error) {
      console.error("Erreur chargement soumissions:", error);
      return {};
    }
  };

  const loadActivitesCompleted = useCallback(() => {
    try {
      const saved = localStorage.getItem(
        `activites_completed_${formationId}_${userId}`,
      );
      let completed = {};
      if (saved) {
        completed = JSON.parse(saved);
      }
      setActivitesCompleted(completed);

      const allCompleted =
        activites.length > 0 && activites.every((a) => completed[a._id]);
      if (allCompleted && !formationCompleted) {
        setFormationCompleted(true);
      }

      return completed;
    } catch (error) {
      console.error("Erreur chargement activités complétées:", error);
      return {};
    }
  }, [formationId, userId, activites, formationCompleted]);

  useEffect(() => {
    loadFormation();
    loadActivites();
    loadRessources();
    loadActivitesCompleted();
    fetchSoumissionsActivites();
  }, [formationId]);

  useEffect(() => {
    const handleExerciceCompleted = () => {
      setTimeout(() => {
        loadActivitesCompleted();
        fetchSoumissionsActivites();
      }, 300);
    };

    window.addEventListener("exerciceCompleted", handleExerciceCompleted);
    window.addEventListener("storage", handleExerciceCompleted);

    return () => {
      window.removeEventListener("exerciceCompleted", handleExerciceCompleted);
      window.removeEventListener("storage", handleExerciceCompleted);
    };
  }, [loadActivitesCompleted]);

  const loadFormation = async () => {
    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_URL}/formations/${formationId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.success) {
        setFormation(response.data.data);
      }
    } catch (error) {
      console.error("Erreur chargement formation:", error);
    }
  };

  const loadActivites = async () => {
    try {
      const token = getAuthToken();
      const response = await axios.get(
        `${API_URL}/formations/${formationId}/activites`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (response.data.success) {
        setActivites(response.data.data);

        const completed = JSON.parse(
          localStorage.getItem(
            `activites_completed_${formationId}_${userId}`,
          ) || "{}",
        );
        const firstIncomplete = response.data.data.find(
          (a) => !completed[a._id],
        );
        if (firstIncomplete) {
          setSelectedActivite(firstIncomplete);
          setViewMode(false);
        } else if (response.data.data[0]) {
          setSelectedActivite(response.data.data[0]);
          setViewMode(true);
        }
      }
    } catch (error) {
      console.error("Erreur chargement activités:", error);
    }
  };

  const loadRessources = async () => {
    try {
      const token = getAuthToken();
      const response = await axios.get(
        `${API_URL}/formations/${formationId}/ressources`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (response.data.success) {
        setRessources(response.data.data);
      }
    } catch (error) {
      console.error("Erreur chargement ressources:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectActivite = (activite) => {
    const isCompleted = activitesCompleted[activite._id];
    setSelectedActivite(activite);
    setViewMode(isCompleted);
    setCoursVu(false);
  };

  const handleCoursVu = () => {
    setCoursVu(true);
    setMessage({
      type: "success",
      text: "✅ Contenu de l'activité marqué comme vu",
    });
    setTimeout(() => setMessage(null), 2000);
  };

  const navigateToExercice = (activite, exercice) => {
    navigate(
      `/apprenant/formation/${formationId}/activite/${activite._id}/exercice/${exercice._id}`,
    );
  };

  const handleTerminerActivite = async () => {
    setSending(true);
    try {
      const toutesReponses = getAllExercicesAnswers(selectedActivite);

      if (toutesReponses.length === 0) {
        setMessage({
          type: "error",
          text: "Aucune réponse trouvée. Veuillez refaire les exercices.",
        });
        setTimeout(() => setMessage(null), 3000);
        setSending(false);
        return;
      }

      const soumissionData = {
        formationId: formationId,
        activiteId: selectedActivite._id,
        activiteTitre: selectedActivite.titre,
        apprenantId: userId,
        apprenantNom: userNom,
        reponses: toutesReponses,
        soumisLe: new Date().toISOString(),
        statut: "en_attente",
      };

      const token = getAuthToken();
      const response = await axios.post(
        `${API_URL}/formations/${formationId}/soumettre-activite`,
        soumissionData,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.data.success) {
        const newCompleted = {
          ...activitesCompleted,
          [selectedActivite._id]: true,
        };

        localStorage.setItem(
          `activites_completed_${formationId}_${userId}`,
          JSON.stringify(newCompleted),
        );

        setActivitesCompleted(newCompleted);

        // La progression est automatiquement recalculée par l'useEffect
        setViewMode(true);
        await fetchSoumissionsActivites();

        const allCompleted =
          activites.length > 0 && activites.every((a) => newCompleted[a._id]);
        if (allCompleted) {
          setFormationCompleted(true);
          setMessage({
            type: "success",
            text: "🎉 Félicitations ! Vous avez terminé toutes les activités de cette formation !",
          });
        } else {
          const completedCount = activites.filter(
            (a) => newCompleted[a._id],
          ).length;
          const newProgress = Math.round(
            (completedCount / activites.length) * 100,
          );
          setMessage({
            type: "success",
            text: `✅ Activité "${selectedActivite.titre}" soumise avec succès ! Progression: ${newProgress}%`,
          });
        }
        setTimeout(() => setMessage(null), 3000);

        const nextActivite = activites.find(
          (a) => !newCompleted[a._id] && a._id !== selectedActivite._id,
        );
        if (nextActivite) {
          setTimeout(() => {
            if (
              window.confirm(
                "Activité terminée ! Voulez-vous passer à l'activité suivante ?",
              )
            ) {
              handleSelectActivite(nextActivite);
            }
          }, 1000);
        }
      } else {
        setMessage({
          type: "error",
          text: response.data.message || "Erreur lors de la soumission",
        });
        setTimeout(() => setMessage(null), 3000);
      }
    } catch (error) {
      console.error("Erreur:", error);
      setMessage({ type: "error", text: "Erreur lors de la soumission" });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setSending(false);
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "video":
        return <Video size={16} className="text-red-500" />;
      case "lien":
        return <LinkIcon size={16} className="text-blue-500" />;
      default:
        return <FileText size={16} className="text-gray-500" />;
    }
  };

  const isActiviteCompleted = (activiteId) =>
    activitesCompleted[activiteId] === true;

  const isReadyToComplete = () => {
    if (!selectedActivite) return false;
    return areAllExercicesCompletedForActivite(selectedActivite);
  };

  const isExerciceCompleted = (activiteId, exerciceId) => {
    const key = `exercice_submitted_${formationId}_${activiteId}_${exerciceId}_${userId}`;
    return localStorage.getItem(key) === "true";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/apprenant/mes-formations")}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                {formation?.titre}
              </h1>
              <p className="text-sm text-gray-500">{formation?.domaine}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs text-gray-500">Progression</p>
              <p className="text-sm font-semibold text-green-600">
                {currentProgress}%
              </p>
            </div>
            <div className="w-32 bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-500 rounded-full h-2 transition-all duration-300"
                style={{ width: `${currentProgress}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {formationCompleted && (
        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Trophy size={24} />
            <span className="font-medium">
              Félicitations ! Vous avez terminé cette formation.
            </span>
          </div>
          <button
            onClick={() => navigate("/apprenant/mes-formations")}
            className="px-4 py-1 bg-white/20 rounded-lg text-sm hover:bg-white/30 transition-colors"
          >
            Voir mes formations
          </button>
        </div>
      )}

      {message && (
        <div
          className={`fixed top-20 right-4 z-50 p-3 rounded-lg shadow-lg ${
            message.type === "success"
              ? "bg-green-500 text-white"
              : "bg-red-500 text-white"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="flex">
        <div className="w-80 bg-white border-r border-gray-200 min-h-screen">
          <div className="p-4 border-b border-gray-200">
            <h2 className="font-semibold text-gray-800 flex items-center gap-2">
              <Activity size={18} className="text-[#2b5ea7]" />
              Activités pratiques
            </h2>
            <div className="mt-2 text-xs text-gray-400">
              {activites.filter((a) => activitesCompleted[a._id]).length}/
              {activites.length} activités terminées
            </div>
          </div>
          <div className="divide-y divide-gray-100">
            {activites.map((activite, idx) => {
              const completed = isActiviteCompleted(activite._id);
              const soumission = soumissionsActivites[activite._id];
              const estCorrige = soumission?.statut === "corrige";

              return (
                <button
                  key={activite._id}
                  onClick={() => handleSelectActivite(activite)}
                  className={`w-full text-left p-4 hover:bg-gray-50 transition-colors flex items-start gap-3 ${
                    selectedActivite?._id === activite._id
                      ? "bg-blue-50 border-l-4 border-l-[#2b5ea7]"
                      : ""
                  }`}
                >
                  <div className="flex-shrink-0">
                    {completed ? (
                      <CheckCircle size={20} className="text-green-500" />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600">
                        {idx + 1}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p
                      className={`text-sm font-medium ${
                        selectedActivite?._id === activite._id
                          ? "text-[#2b5ea7]"
                          : "text-gray-800"
                      }`}
                    >
                      {activite.titre}
                      {completed && (
                        <span className="ml-2 text-xs text-green-600">
                          (Terminée)
                        </span>
                      )}
                      {estCorrige && (
                        <span className="ml-2 text-xs text-purple-600">
                          (Corrigée)
                        </span>
                      )}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      {activite.exercices && activite.exercices.length > 0 && (
                        <span className="text-xs text-gray-400">
                          📝 {activite.exercices.length} exercice(s)
                        </span>
                      )}
                      {activite.duree && (
                        <span className="text-xs text-gray-400">
                          ⏱️ {activite.duree}
                        </span>
                      )}
                      {soumission?.moyenne && (
                        <span className="text-xs text-purple-600">
                          📊 Note: {soumission.moyenne.toFixed(1)}/20
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronRight
                    size={16}
                    className="text-gray-300 flex-shrink-0"
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 p-6">
          {ressources.length > 0 && (
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-4 mb-6 border border-purple-100">
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <FileText size={18} className="text-purple-600" />
                Ressources pédagogiques de la formation
              </h3>
              <div className="flex flex-wrap gap-3">
                {ressources.map((ressource) => (
                  <a
                    key={ressource._id}
                    href={ressource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg border border-gray-200 hover:shadow-md transition-all group"
                  >
                    {getTypeIcon(ressource.type)}
                    <span className="text-sm font-medium text-gray-700 group-hover:text-[#2b5ea7]">
                      {ressource.titre}
                    </span>
                    <ExternalLink size={12} className="text-gray-400" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {selectedActivite ? (
            <div className="max-w-4xl mx-auto">
              <div className="mb-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">
                      {selectedActivite.titre}
                    </h2>
                    <p className="text-gray-500">
                      {selectedActivite.description}
                    </p>
                    {selectedActivite.objectifs &&
                      selectedActivite.objectifs.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {selectedActivite.objectifs.map((obj, i) => (
                            <span
                              key={i}
                              className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full"
                            >
                              🎯 {obj}
                            </span>
                          ))}
                        </div>
                      )}
                  </div>
                  {viewMode && (
                    <div className="px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-sm flex items-center gap-2">
                      <CheckCircle size={14} />
                      Activité terminée
                    </div>
                  )}
                </div>
              </div>

              {soumissionsActivites[selectedActivite._id]?.statut ===
                "corrige" && (
                <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 mb-6">
                  <h3 className="font-semibold text-purple-800 mb-3 flex items-center gap-2">
                    <Award size={18} /> Correction du formateur
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                      <span className="font-medium">
                        Moyenne de l'activité :
                      </span>
                      <span className="text-2xl font-bold text-purple-700">
                        {soumissionsActivites[
                          selectedActivite._id
                        ].moyenne?.toFixed(1)}
                        /20
                      </span>
                    </div>
                    {soumissionsActivites[selectedActivite._id].feedback && (
                      <div className="p-3 bg-white rounded-lg">
                        <p className="text-sm text-gray-600 mb-1">
                          💬 Feedback :
                        </p>
                        <p className="text-gray-700">
                          {soumissionsActivites[selectedActivite._id].feedback}
                        </p>
                      </div>
                    )}
                    <div className="p-3 bg-white rounded-lg">
                      <p className="text-sm text-gray-600 mb-2">
                        📝 Détail des notes :
                      </p>
                      {soumissionsActivites[selectedActivite._id].reponses?.map(
                        (rep, idx) => (
                          <div
                            key={idx}
                            className="flex justify-between items-center py-1 border-b border-gray-100"
                          >
                            <span className="text-sm">
                              Exercice {idx + 1}: {rep.exerciceTitre}
                            </span>
                            <span className="font-medium">
                              {rep.note ? `${rep.note}/20` : "Non noté"}
                            </span>
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                </div>
              )}

              {selectedActivite.exercices &&
                selectedActivite.exercices.length > 0 && (
                  <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
                    <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                      <CheckSquare size={18} className="text-green-600" />
                      Exercices pratiques
                    </h3>
                    <div className="space-y-4">
                      {selectedActivite.exercices.map((exercice, idx) => {
                        const isCompleted = isExerciceCompleted(
                          selectedActivite._id,
                          exercice._id,
                        );
                        const soumission =
                          soumissionsActivites[selectedActivite._id];
                        const reponseCorrigee = soumission?.reponses?.find(
                          (r) => r.exerciceId === exercice._id,
                        );
                        const noteFormateur = reponseCorrigee?.note;

                        return (
                          <div
                            key={exercice._id}
                            className={`border rounded-lg p-4 transition-all ${
                              isCompleted
                                ? "border-green-200 bg-green-50"
                                : "border-gray-200 bg-white hover:shadow-md"
                            }`}
                          >
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center text-xs font-bold text-gray-600">
                                    {idx + 1}
                                  </span>
                                  <h4 className="font-medium text-gray-800">
                                    {exercice.titre}
                                  </h4>
                                  <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">
                                    {exercice.type === "pratique"
                                      ? "Pratique"
                                      : "Théorique"}
                                  </span>
                                  {isCompleted && (
                                    <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full flex items-center gap-1">
                                      <CheckCircle size={10} />
                                      Complété
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm text-gray-600 mb-3 ml-8">
                                  {exercice.enonce}
                                </p>

                                {noteFormateur !== undefined && (
                                  <div className="ml-8 mb-3 p-2 bg-purple-50 rounded-lg inline-block">
                                    <span className="text-xs font-medium text-purple-700">
                                      📊 Note du formateur: {noteFormateur}/20
                                    </span>
                                  </div>
                                )}
                              </div>

                              <button
                                onClick={() =>
                                  navigateToExercice(selectedActivite, exercice)
                                }
                                className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors ${
                                  isCompleted
                                    ? "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                    : "bg-[#0055a2] text-white hover:bg-[#003d7a]"
                                }`}
                              >
                                {isCompleted ? (
                                  <>
                                    <Eye size={14} /> Revoir
                                  </>
                                ) : (
                                  <>
                                    <Play size={14} /> Faire l'exercice
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

              {!viewMode && !isActiviteCompleted(selectedActivite._id) && (
                <div className="bg-white rounded-xl border border-gray-200 p-6 sticky bottom-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">
                        Pour valider cette activité, vous devez :
                      </p>
                      <ul className="text-xs text-gray-500 space-y-1">
                        <li className="flex items-center gap-2">
                          {isReadyToComplete() ? (
                            <CheckCircle size={12} className="text-green-500" />
                          ) : (
                            <div className="w-3 h-3 rounded-full border border-gray-300" />
                          )}
                          <span>Compléter tous les exercices</span>
                        </li>
                      </ul>
                      {!isReadyToComplete() && selectedActivite.exercices && (
                        <p className="text-xs text-orange-500 mt-2">
                          {
                            selectedActivite.exercices.filter(
                              (ex) =>
                                !isExerciceCompleted(
                                  selectedActivite._id,
                                  ex._id,
                                ),
                            ).length
                          }{" "}
                          exercice(s) restant(s)
                        </p>
                      )}
                    </div>
                    <button
                      onClick={handleTerminerActivite}
                      disabled={sending || !isReadyToComplete()}
                      className={`px-6 py-3 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap ${
                        isReadyToComplete()
                          ? "bg-green-600 text-white hover:bg-green-700 cursor-pointer"
                          : "bg-gray-200 text-gray-400 cursor-not-allowed"
                      }`}
                    >
                      {sending ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <CheckCircle size={16} />
                      )}
                      {sending ? "Envoi..." : "Valider l'activité"}
                    </button>
                  </div>
                </div>
              )}

              {viewMode &&
                soumissionsActivites[selectedActivite._id]?.statut !==
                  "corrige" && (
                  <div className="bg-green-50 rounded-xl p-4 text-center">
                    <Trophy size={24} className="text-green-600 mx-auto mb-2" />
                    <p className="text-green-700 font-medium">
                      Félicitations ! Vous avez complété cette activité.
                    </p>
                    <p className="text-sm text-green-600 mt-1">
                      En attente de correction du formateur.
                    </p>
                  </div>
                )}

              {viewMode &&
                soumissionsActivites[selectedActivite._id]?.statut ===
                  "corrige" && (
                  <div className="bg-purple-50 rounded-xl p-4 text-center">
                    <Award size={24} className="text-purple-600 mx-auto mb-2" />
                    <p className="text-purple-700 font-medium">
                      Activité corrigée !
                    </p>
                    <p className="text-sm text-purple-600 mt-1">
                      Vous pouvez voir votre note et les commentaires du
                      formateur ci-dessus.
                    </p>
                  </div>
                )}
            </div>
          ) : (
            <div className="text-center py-16">
              <Activity className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">
                Sélectionnez une activité pour commencer
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApprenantFormationContenu;
