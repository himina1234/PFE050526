// frontend/src/pages/ApprenantMesFormations.js - Version CORRIGÉE
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import {
  BookOpen,
  Clock,
  Play,
  XCircle,
  Clock as ClockIcon,
  Calendar,
  ChevronLeft,
  AlertCircle,
  Award,
  Loader2,
  Lock,
  Star,
  Activity,
} from "lucide-react";

const ApprenantMesFormations = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [formations, setFormations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("encours");

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
  const getAuthToken = () => localStorage.getItem("token");

  // Récupérer l'ID utilisateur
  const getUserId = () => {
    if (user?.id) return user.id;
    if (user?._id) return user._id;

    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        return parsedUser?.id || parsedUser?._id;
      } catch (e) {
        return null;
      }
    }
    return null;
  };

  useEffect(() => {
    const token = getAuthToken();
    const userId = getUserId();

    console.log("=== INITIALISATION ===");
    console.log("Token:", token ? "Présent" : "Absent");
    console.log("UserId:", userId);

    if (token && userId) {
      fetchMesFormations();
    } else if (token && !userId) {
      fetchUserIdFromToken();
    } else if (!token) {
      setError("Veuillez vous connecter");
      setLoading(false);
      navigate("/login");
    }
  }, []);

  const fetchUserIdFromToken = async () => {
    try {
      const token = getAuthToken();
      if (!token) {
        setError("Token manquant");
        setLoading(false);
        return;
      }

      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map(function (c) {
            return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
          })
          .join(""),
      );

      const decodedToken = JSON.parse(jsonPayload);
      const userId = decodedToken.id || decodedToken.userId || decodedToken._id;

      if (userId) {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          try {
            const parsedUser = JSON.parse(storedUser);
            parsedUser.id = userId;
            localStorage.setItem("user", JSON.stringify(parsedUser));
          } catch (e) {
            localStorage.setItem("user", JSON.stringify({ id: userId }));
          }
        } else {
          localStorage.setItem("user", JSON.stringify({ id: userId }));
        }
        fetchMesFormations();
      } else {
        setError("Impossible d'identifier l'utilisateur");
        setLoading(false);
      }
    } catch (error) {
      console.error("Erreur décodage token:", error);
      setError("Session invalide, veuillez vous reconnecter");
      setLoading(false);
      navigate("/login");
    }
  };

  // Charger les formations de l'apprenant
  const fetchMesFormations = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = getAuthToken();
      const userId = getUserId();

      if (!token || !userId) {
        setError("Session invalide, veuillez vous reconnecter");
        setLoading(false);
        return;
      }

      console.log("📡 Appel API: GET /affectations");
      const affectationsResponse = await axios.get(`${API_URL}/affectations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!affectationsResponse.data.success) {
        setError("Erreur lors du chargement des affectations");
        setLoading(false);
        return;
      }

      // Filtrer les affectations de l'apprenant
      const userAffectations = affectationsResponse.data.data.filter(
        (affectation) => {
          const affectationUserId = affectation.userId?.toString();
          const currentUserId = userId.toString();
          return (
            affectationUserId === currentUserId &&
            affectation.userType === "apprenants"
          );
        },
      );

      console.log(`📊 ${userAffectations.length} affectations trouvées`);

      if (userAffectations.length === 0) {
        setFormations([]);
        setLoading(false);
        return;
      }

      // Récupérer les détails des formations
      const formationIds = [
        ...new Set(userAffectations.map((a) => a.formationId)),
      ];
      console.log("🎯 IDs des formations:", formationIds);

      const formationsPromises = formationIds.map(async (id) => {
        try {
          const response = await axios.get(`${API_URL}/formations/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (response.data.success) {
            return response.data.data;
          }
          return null;
        } catch (err) {
          console.error(`❌ Erreur chargement formation ${id}:`, err.message);
          return null;
        }
      });

      const formationsData = await Promise.all(formationsPromises);
      const validFormations = formationsData.filter((f) => f !== null);

      console.log(`✅ ${validFormations.length} formations chargées`);

      if (validFormations.length === 0) {
        setFormations([]);
        setLoading(false);
        return;
      }

      // Récupérer la progression pour chaque formation
      const formationsWithProgress = await Promise.all(
        validFormations.map(async (formation) => {
          console.log(`📚 Traitement formation: ${formation.titre}`);

          try {
            // 1. Récupérer les activités de la formation
            let activites = [];
            try {
              const activitesResponse = await axios.get(
                `${API_URL}/formations/${formation._id}/activites`,
                { headers: { Authorization: `Bearer ${token}` } },
              );
              activites = activitesResponse.data.success
                ? activitesResponse.data.data
                : [];
              console.log(`  📝 ${activites.length} activités trouvées`);
            } catch (err) {
              console.log(`  ⚠️ Pas d'activités pour cette formation`);
            }

            // 2. Récupérer les soumissions de l'apprenant pour cette formation
            let soumissions = [];
            try {
              const soumissionsResponse = await axios.get(
                `${API_URL}/formations/${formation._id}/soumissions-activites/apprenant/${userId}`,
                { headers: { Authorization: `Bearer ${token}` } },
              );
              if (soumissionsResponse.data.success) {
                soumissions = soumissionsResponse.data.data;
              }
              console.log(`  📄 ${soumissions.length} soumissions trouvées`);
            } catch (err) {
              console.log(`  ⚠️ Pas de soumissions pour cette formation`);
            }

            // Créer un map des soumissions par activitéId
            const soumissionsMap = {};
            soumissions.forEach((s) => {
              soumissionsMap[s.activiteId] = s;
            });

            // Calculer la progression
            let activitesCompleted = 0;
            let activitesCorrected = 0;

            activites.forEach((activite) => {
              const soumission = soumissionsMap[activite._id];
              if (soumission) {
                activitesCompleted++;
                if (soumission.statut === "corrige") {
                  activitesCorrected++;
                }
              }
            });

            const totalActivites = activites.length;
            const progression =
              totalActivites > 0
                ? Math.round((activitesCompleted / totalActivites) * 100)
                : 0;
            const isFullyCorrected =
              totalActivites > 0 && activitesCorrected === totalActivites;

            console.log(
              `  📊 Progression: ${progression}% (${activitesCompleted}/${totalActivites})`,
            );

            return {
              ...formation,
              activites,
              progression,
              activitesCompleted,
              activitesCorrected,
              totalActivites,
              isFullyCorrected,
            };
          } catch (err) {
            console.error(
              `❌ Erreur traitement formation ${formation._id}:`,
              err,
            );
            return {
              ...formation,
              activites: [],
              progression: 0,
              activitesCompleted: 0,
              activitesCorrected: 0,
              totalActivites: 0,
              isFullyCorrected: false,
            };
          }
        }),
      );

      // Trier par date de début
      const sortedFormations = [...formationsWithProgress].sort((a, b) => {
        const dateA = a.dateDebut
          ? new Date(a.dateDebut)
          : new Date(8640000000000000);
        const dateB = b.dateDebut
          ? new Date(b.dateDebut)
          : new Date(8640000000000000);
        return dateA - dateB;
      });

      setFormations(sortedFormations);
      console.log("🎉 Formations chargées avec succès !");
    } catch (error) {
      console.error("❌ Erreur globale:", error);
      if (error.response?.status === 401) {
        setError("Session expirée, veuillez vous reconnecter");
        setTimeout(() => navigate("/login"), 2000);
      } else {
        setError(
          error.response?.data?.message ||
            "Erreur lors du chargement des formations",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const getDateFin = (formation) => {
    if (!formation.dateDebut) return null;
    const dateDebut = new Date(formation.dateDebut);
    if (!formation.duree) return null;

    const dureeMatch = formation.duree.match(/(\d+)/);
    if (dureeMatch) {
      const dateFin = new Date(dateDebut);
      dateFin.setMonth(dateFin.getMonth() + parseInt(dureeMatch[1]));
      return dateFin;
    }
    return null;
  };

  const getFormationStatut = (formation) => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const dateDebut = formation.dateDebut
      ? new Date(formation.dateDebut)
      : null;
    if (dateDebut) dateDebut.setHours(0, 0, 0, 0);

    // Si toutes les activités sont corrigées
    if (formation.isFullyCorrected && formation.totalActivites > 0) {
      return "terminee";
    }

    // Si la formation est inactive
    if (formation.statut === "inactif") {
      return "inactif";
    }

    // Si la date de début est dans le futur
    if (dateDebut && dateDebut > now) {
      return "a_venir";
    }

    return "encours";
  };

  const isFormationUnlocked = (formation, index) => {
    if (index === 0) return true;
    const previousFormation = formations[index - 1];
    if (!previousFormation) return true;
    const previousStatut = getFormationStatut(previousFormation);
    return previousStatut === "terminee";
  };

  const getStatutBadge = (statut) => {
    switch (statut) {
      case "encours":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
            <Play size={12} /> En cours
          </span>
        );
      case "a_venir":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
            <ClockIcon size={12} /> À venir
          </span>
        );
      case "terminee":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
            <Award size={12} /> Terminée
          </span>
        );
      case "inactif":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
            <XCircle size={12} /> Inactive
          </span>
        );
      default:
        return null;
    }
  };

  const getFilteredFormations = () => {
    switch (activeTab) {
      case "encours":
        return formations.filter((f) => getFormationStatut(f) === "encours");
      case "a_venir":
        return formations.filter((f) => getFormationStatut(f) === "a_venir");
      case "terminees":
        return formations.filter((f) => getFormationStatut(f) === "terminee");
      default:
        return formations;
    }
  };

  const tabs = [
    { id: "encours", label: "En cours", icon: Play },
    { id: "a_venir", label: "À venir", icon: ClockIcon },
    { id: "terminees", label: "Terminées", icon: Award },
  ];

  const filteredFormations = getFilteredFormations();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2
          className="h-8 w-8 animate-spin"
          style={{ color: "#122E8E" }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/apprenant")}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <h1 className="text-xl font-bold text-gray-800">Mes formations</h1>
        </div>
      </div>

      <main className="p-6">
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm flex items-center gap-2">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {/* Onglets */}
        <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200 pb-2">
          {tabs.map((tab) => {
            const count = formations.filter(
              (f) => getFormationStatut(f) === tab.id,
            ).length;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                  activeTab === tab.id
                    ? "text-white shadow-md"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
                style={
                  activeTab === tab.id ? { backgroundColor: "#122E8E" } : {}
                }
              >
                <tab.icon size={16} />
                {tab.label}
                {count > 0 && (
                  <span
                    className={`ml-1 px-2 py-0.5 rounded-full text-xs ${
                      activeTab === tab.id
                        ? "bg-white/20 text-white"
                        : "bg-gray-300 text-gray-700"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Contenu */}
        {filteredFormations.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
            <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              Aucune formation
            </h3>
            <p className="text-gray-400">
              {activeTab === "encours" &&
                "Vous n'avez aucune formation en cours"}
              {activeTab === "a_venir" && "Aucune formation à venir"}
              {activeTab === "terminees" && "Aucune formation terminée"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredFormations.map((formation, index) => {
              const formationStatut = getFormationStatut(formation);
              const isLocked =
                formationStatut === "a_venir" &&
                !isFormationUnlocked(formation, index);
              const dateDebut = formation.dateDebut
                ? new Date(formation.dateDebut).toLocaleDateString()
                : "Date flexible";
              const progression = formation.progression || 0;

              return (
                <div
                  key={formation._id}
                  className={`bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-md transition-shadow ${
                    formationStatut === "encours"
                      ? "border-l-4 border-l-green-500"
                      : formationStatut === "a_venir"
                        ? "border-l-4 border-l-blue-500"
                        : "border-l-4 border-l-gray-300"
                  } ${isLocked ? "opacity-75" : ""}`}
                >
                  {/* Bannière */}
                  <div
                    className="relative h-28 bg-gradient-to-r"
                    style={{
                      background: "linear-gradient(to right, #122E8E, #0e2368)",
                    }}
                  >
                    <div className="absolute inset-0 bg-black/20"></div>
                    <div className="absolute top-3 right-3">
                      {getStatutBadge(formationStatut)}
                    </div>
                    <div className="absolute bottom-3 left-3">
                      <span className="px-2 py-1 bg-white/20 backdrop-blur-sm rounded-lg text-xs text-white font-medium">
                        {formation.domaine}
                      </span>
                    </div>
                    {isLocked && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <Lock size={32} className="text-white" />
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    <h3 className="font-bold text-gray-800 text-lg mb-1 line-clamp-1">
                      {formation.titre}
                    </h3>
                    <p className="text-gray-500 text-sm mb-3 line-clamp-2">
                      {formation.description}
                    </p>

                    <div className="flex items-center gap-3 text-xs text-gray-400 mb-3">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} />
                        Début: {dateDebut}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        Durée: {formation.duree}
                      </span>
                    </div>

                    {/* Progression */}
                    {(formationStatut === "encours" ||
                      formationStatut === "terminee") && (
                      <div className="mb-4">
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                          <span>Progression</span>
                          <span className="font-medium text-green-600">
                            {progression}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-green-500 rounded-full h-2 transition-all duration-300"
                            style={{ width: `${progression}%` }}
                          ></div>
                        </div>
                        <div className="flex justify-between text-xs text-gray-400 mt-1">
                          <span>
                            Activités: {formation.activitesCompleted || 0}/
                            {formation.totalActivites || 0}
                          </span>
                          {formation.activitesCorrected > 0 && (
                            <span className="flex items-center gap-1">
                              <Star size={10} className="text-yellow-500" />
                              {formation.activitesCorrected} corrigées
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Bouton d'action */}
                    {formationStatut === "encours" && (
                      <button
                        onClick={() =>
                          navigate(`/apprenant/formation/${formation._id}`)
                        }
                        className="w-full py-2.5 text-white rounded-lg transition-colors text-sm font-medium flex items-center justify-center gap-2"
                        style={{ backgroundColor: "#122E8E" }}
                        onMouseEnter={(e) => {
                          e.target.style.backgroundColor = "#0e2368";
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.backgroundColor = "#122E8E";
                        }}
                      >
                        <Play size={16} />{" "}
                        {progression > 0 ? "Continuer" : "Commencer"} la
                        formation
                      </button>
                    )}

                    {formationStatut === "a_venir" && (
                      <button
                        disabled={isLocked}
                        className={`w-full py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 ${
                          isLocked
                            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                            : "bg-blue-100 text-blue-600 cursor-pointer hover:bg-blue-200"
                        }`}
                        onClick={() =>
                          !isLocked &&
                          navigate(`/apprenant/formation/${formation._id}`)
                        }
                      >
                        <ClockIcon size={16} />
                        {isLocked ? "Verrouillé" : "À venir"}
                      </button>
                    )}

                    {formationStatut === "terminee" && (
                      <button
                        onClick={() =>
                          navigate(`/apprenant/certificat/${formation._id}`)
                        }
                        className="w-full py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium flex items-center justify-center gap-2"
                      >
                        <Award size={16} /> Voir le certificat
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default ApprenantMesFormations;
