// frontend/src/pages/ApprenantMonService.js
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
  Building2,
  UserCheck,
  Mail,
  CreditCard,
  Shield,
  FileText,
  Laptop,
  Users,
} from "lucide-react";

const ApprenantMonService = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [formations, setFormations] = useState([]);
  const [userService, setUserService] = useState(null);
  const [serviceIcon, setServiceIcon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("encours");

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
  const getAuthToken = () => localStorage.getItem("token");

  // Icônes pour les services
  const getServiceIconComponent = (serviceNom) => {
    switch (serviceNom) {
      case "RH & Moyens Généraux":
        return <UserCheck size={24} className="text-blue-500" />;
      case "Exploitation des Services Postaux":
        return <Mail size={24} className="text-green-500" />;
      case "Services Monétiques & Financiers":
        return <CreditCard size={24} className="text-purple-500" />;
      case "Informatique":
        return <Laptop size={24} className="text-cyan-500" />;
      case "Budget & Comptabilité":
        return <FileText size={24} className="text-orange-500" />;
      case "Inspection":
        return <Shield size={24} className="text-red-500" />;
      default:
        return <Building2 size={24} className="text-gray-500" />;
    }
  };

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

    if (token && userId) {
      fetchUserService();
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

        fetchUserService();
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

  // Récupérer le service de l'apprenant
  const fetchUserService = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = getAuthToken();
      const userId = getUserId();

      if (!token || !userId) {
        setError("Session invalide");
        setLoading(false);
        return;
      }

      // Récupérer les affectations de l'apprenant
      console.log("📡 Récupération des affectations...");
      const affectationsResponse = await axios.get(`${API_URL}/affectations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!affectationsResponse.data.success) {
        setError("Erreur lors du chargement des affectations");
        setLoading(false);
        return;
      }

      // Trouver l'affectation de l'apprenant (son service)
      const userAffectation = affectationsResponse.data.data.find(
        (affectation) => {
          const affectationUserId = affectation.userId?.toString();
          const currentUserId = userId.toString();
          return (
            affectationUserId === currentUserId &&
            affectation.userType === "apprenants" &&
            affectation.statut === "active"
          );
        },
      );

      if (!userAffectation) {
        console.log("⚠️ Aucun service affecté à cet apprenant");
        setUserService(null);
        setLoading(false);
        return;
      }

      const userServiceName =
        userAffectation.serviceNom || userAffectation.serviceId;
      console.log(`✅ Service de l'apprenant: ${userServiceName}`);
      setUserService(userServiceName);
      setServiceIcon(getServiceIconComponent(userServiceName));

      // Récupérer les formations du service
      await fetchFormationsByService(userServiceName);
    } catch (error) {
      console.error("❌ Erreur:", error);
      setError("Erreur lors du chargement de votre service");
      setLoading(false);
    }
  };

  // Récupérer les formations par service
  const fetchFormationsByService = async (serviceNom) => {
    try {
      const token = getAuthToken();

      // Récupérer toutes les formations
      const formationsResponse = await axios.get(`${API_URL}/formations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!formationsResponse.data.success) {
        setError("Erreur lors du chargement des formations");
        setLoading(false);
        return;
      }

      // Filtrer les formations par domaine (service)
      const serviceFormations = formationsResponse.data.data.filter(
        (formation) =>
          formation.domaine === serviceNom && formation.statut === "actif",
      );

      console.log(
        `📚 ${serviceFormations.length} formations trouvées pour le service ${serviceNom}`,
      );

      // Enrichir les formations avec les informations de progression
      const formationsWithProgress = await Promise.all(
        serviceFormations.map(async (formation) => {
          try {
            // Récupérer les missions de la formation
            let missions = [];
            try {
              const missionsResponse = await axios.get(
                `${API_URL}/formations/${formation._id}/missions`,
                { headers: { Authorization: `Bearer ${token}` } },
              );
              missions = missionsResponse.data.success
                ? missionsResponse.data.data
                : [];
            } catch (err) {
              console.log(`  ⚠️ Pas de missions pour ${formation.titre}`);
            }

            // Récupérer les soumissions de l'apprenant
            let soumissions = [];
            try {
              const userId = getUserId();
              const soumissionsResponse = await axios.get(
                `${API_URL}/soumissions/apprenant/${userId}`,
                { headers: { Authorization: `Bearer ${token}` } },
              );
              if (soumissionsResponse.data.success) {
                soumissions = soumissionsResponse.data.data.filter(
                  (s) => s.formationId === formation._id,
                );
              }
            } catch (err) {
              console.log(`  ⚠️ Pas de soumissions pour ${formation.titre}`);
            }

            let missionsCompletedCount = 0;
            let missionsCorrectedCount = 0;

            for (const mission of missions) {
              const missionSoumissions = soumissions.filter(
                (s) => s.missionId === mission._id,
              );

              if (missionSoumissions.length > 0) {
                missionsCompletedCount++;
                const allCorrected = missionSoumissions.every(
                  (s) => s.statut === "corrige",
                );
                if (allCorrected) {
                  missionsCorrectedCount++;
                }
              }
            }

            const totalMissions = missions.length;
            const progression =
              totalMissions > 0
                ? Math.round((missionsCompletedCount / totalMissions) * 100)
                : 0;
            const isFullyCorrected =
              totalMissions > 0 && missionsCorrectedCount === totalMissions;

            return {
              ...formation,
              missions,
              progression,
              missionsCompletedCount,
              missionsCorrectedCount,
              totalMissions,
              isFullyCorrected,
              soumissions,
            };
          } catch (err) {
            console.error(`Erreur traitement formation ${formation._id}:`, err);
            return {
              ...formation,
              missions: [],
              progression: 0,
              missionsCompletedCount: 0,
              missionsCorrectedCount: 0,
              totalMissions: 0,
              isFullyCorrected: false,
              soumissions: [],
            };
          }
        }),
      );

      // Trier les formations par date de début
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
    } catch (error) {
      console.error("❌ Erreur chargement formations:", error);
      setError("Erreur lors du chargement des formations");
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

    const dateFin = getDateFin(formation);
    if (dateFin) dateFin.setHours(0, 0, 0, 0);

    if (formation.isFullyCorrected) {
      return "terminee";
    }

    if (dateDebut && dateDebut > now) {
      return "a_venir";
    }

    return "encours";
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
          <h1 className="text-xl font-bold text-gray-800">Mon Service</h1>
        </div>
      </div>

      <main className="p-6">
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm flex items-center gap-2">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {/* Information du service */}
        {userService ? (
          <div className="mb-8 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-xl p-6 border border-indigo-100">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white rounded-xl shadow-sm">
                {serviceIcon}
              </div>
              <div>
                <p className="text-sm text-indigo-600 font-medium">
                  Mon service
                </p>
                <h2 className="text-2xl font-bold text-gray-800">
                  {userService}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {formations.length} formation
                  {formations.length > 1 ? "s" : ""} disponible
                  {formations.length > 1 ? "s" : ""}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="mb-8 bg-yellow-50 rounded-xl p-6 border border-yellow-200 text-center">
            <Building2 className="h-12 w-12 text-yellow-500 mx-auto mb-3" />
            <h2 className="text-lg font-semibold text-gray-800">
              Aucun service affecté
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Vous n'êtes pas encore affecté à un service. Veuillez contacter
              votre administrateur.
            </p>
          </div>
        )}

        {/* Onglets - seulement si l'utilisateur a un service */}
        {userService && formations.length > 0 && (
          <>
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

            {/* Contenu des formations */}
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
                {filteredFormations.map((formation) => {
                  const formationStatut = getFormationStatut(formation);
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
                      }`}
                    >
                      {/* Bannière */}
                      <div
                        className="relative h-28 bg-gradient-to-r"
                        style={{
                          background:
                            "linear-gradient(to right, #122E8E, #0e2368)",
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
                                Missions:{" "}
                                {formation.missionsCompletedCount || 0}/
                                {formation.totalMissions || 0}
                              </span>
                              {formation.missionsCorrectedCount > 0 && (
                                <span className="flex items-center gap-1">
                                  <Star size={10} className="text-yellow-500" />
                                  {formation.missionsCorrectedCount} corrigées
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
                            disabled
                            className="w-full py-2.5 bg-blue-100 text-blue-600 rounded-lg text-sm font-medium flex items-center justify-center gap-2 cursor-not-allowed opacity-60"
                          >
                            <ClockIcon size={16} />À venir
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
          </>
        )}

        {/* Message si formations vides */}
        {userService && formations.length === 0 && (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
            <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              Aucune formation disponible
            </h3>
            <p className="text-gray-400">
              Aucune formation n'est actuellement disponible pour votre service.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default ApprenantMonService;
