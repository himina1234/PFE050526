// frontend/src/pages/FormateurEvaluations.js - Version corrigée avec les bonnes routes
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ChevronLeft,
  Users,
  FileText,
  CheckCircle,
  Clock,
  Search,
  Eye,
  Send,
  X,
  Loader2,
  Target,
  ArrowRight,
  Star,
  Power,
  Calendar,
  Award,
  TrendingUp,
  BookOpen,
  Download,
  Activity,
  CheckSquare,
  Building2,
} from "lucide-react";

const FormateurEvaluations = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [apprenants, setApprenants] = useState([]);
  const [filteredApprenants, setFilteredApprenants] = useState([]);
  const [selectedApprenant, setSelectedApprenant] = useState(null);
  const [activitesApprenant, setActivitesApprenant] = useState([]);
  const [searchApprenantTerm, setSearchApprenantTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [showCorrectionModal, setShowCorrectionModal] = useState(false);
  const [selectedSoumission, setSelectedSoumission] = useState(null);
  const [selectedActivite, setSelectedActivite] = useState(null);
  const [correctionMoyenne, setCorrectionMoyenne] = useState("");
  const [correctionFeedback, setCorrectionFeedback] = useState("");
  const [sending, setSending] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exercicesNotes, setExercicesNotes] = useState({});
  const [userService, setUserService] = useState(null);
  const [formations, setFormations] = useState([]);

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
  const getAuthToken = () => localStorage.getItem("token");

  const getMention = (moyenne) => {
    if (moyenne >= 18)
      return {
        text: "Excellent",
        color: "bg-purple-100 text-purple-700",
        icon: "🏆",
      };
    if (moyenne >= 16)
      return {
        text: "Très bien",
        color: "bg-blue-100 text-blue-700",
        icon: "🎓",
      };
    if (moyenne >= 14)
      return { text: "Bien", color: "bg-green-100 text-green-700", icon: "✅" };
    if (moyenne >= 12)
      return {
        text: "Assez bien",
        color: "bg-cyan-100 text-cyan-700",
        icon: "📊",
      };
    if (moyenne >= 10)
      return {
        text: "Passable",
        color: "bg-yellow-100 text-yellow-700",
        icon: "⚠️",
      };
    return {
      text: "Insuffisant",
      color: "bg-red-100 text-red-700",
      icon: "❌",
    };
  };

  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser");
    if (!savedUser) {
      navigate("/login");
      return;
    }
    setCurrentUser(JSON.parse(savedUser));
  }, [navigate]);

  // Récupérer le service du formateur et les apprenants
  const fetchFormateurData = async () => {
    setLoading(true);
    try {
      const token = getAuthToken();
      const userId = currentUser?._id || currentUser?.id;

      if (!userId) {
        setMessage({ type: "error", text: "Utilisateur non identifié" });
        setLoading(false);
        return;
      }

      // 1. Récupérer toutes les affectations
      const affectationsResponse = await axios.get(`${API_URL}/affectations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!affectationsResponse.data.success) {
        setMessage({ type: "error", text: "Erreur chargement affectations" });
        setLoading(false);
        return;
      }

      // 2. Trouver le service du formateur
      const formateurAffectation = affectationsResponse.data.data.find(
        (a) => a.userId === userId && a.userType === "formateurs-ap",
      );

      if (!formateurAffectation) {
        setMessage({
          type: "warning",
          text: "Vous n'êtes pas affecté à un service",
        });
        setLoading(false);
        return;
      }

      const serviceName = formateurAffectation.serviceNom;
      setUserService(serviceName);

      // 3. Récupérer les apprenants affectés à ce service
      const apprenantsAffectations = affectationsResponse.data.data.filter(
        (a) => a.serviceNom === serviceName && a.userType === "apprenants",
      );

      console.log(
        `📊 ${apprenantsAffectations.length} apprenants dans le service ${serviceName}`,
      );

      if (apprenantsAffectations.length === 0) {
        setApprenants([]);
        setFilteredApprenants([]);
        setLoading(false);
        return;
      }

      // 4. Récupérer les détails des apprenants
      const apprenantsData = [];

      for (const affectation of apprenantsAffectations) {
        try {
          // Récupérer les détails de l'apprenant
          const userResponse = await axios.get(
            `${API_URL}/users/${affectation.userId}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );

          if (userResponse.data.success) {
            const apprenant = userResponse.data.data;

            // Récupérer TOUTES les soumissions de l'apprenant via la route existante
            // Utiliser la route /soumissions/:apprenantId
            let soumissions = [];
            try {
              const soumissionsResponse = await axios.get(
                `${API_URL}/soumissions/${affectation.userId}`,
                { headers: { Authorization: `Bearer ${token}` } },
              );
              if (soumissionsResponse.data.success) {
                soumissions = soumissionsResponse.data.data;
              }
            } catch (err) {
              console.log(
                `Pas de soumissions pour ${apprenant.prenom} ${apprenant.nom}`,
              );
            }

            let totalMoyennes = 0;
            let activitesSoumises = 0;

            soumissions.forEach((soumission) => {
              if (soumission.note && soumission.note > 0) {
                totalMoyennes += soumission.note;
                activitesSoumises++;
              }
            });

            const moyenneGenerale =
              activitesSoumises > 0
                ? (totalMoyennes / activitesSoumises).toFixed(1)
                : null;
            const mention = moyenneGenerale
              ? getMention(parseFloat(moyenneGenerale))
              : null;

            apprenantsData.push({
              ...apprenant,
              dateAffectation: affectation.dateAffectation,
              moyenne: moyenneGenerale,
              mention: mention,
              activitesSoumises: activitesSoumises,
            });
          }
        } catch (err) {
          console.error(
            `Erreur récupération apprenant ${affectation.userId}:`,
            err,
          );
        }
      }

      // Trier par moyenne décroissante
      apprenantsData.sort((a, b) => {
        if (!a.moyenne) return 1;
        if (!b.moyenne) return -1;
        return parseFloat(b.moyenne) - parseFloat(a.moyenne);
      });

      setApprenants(apprenantsData);
      setFilteredApprenants(apprenantsData);

      // Récupérer les formations du service
      const formationsResponse = await axios.get(`${API_URL}/formations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (formationsResponse.data.success) {
        const serviceFormations = formationsResponse.data.data.filter(
          (f) => f.domaine === serviceName && f.statut === "actif",
        );
        setFormations(serviceFormations);
      }
    } catch (error) {
      console.error("Erreur chargement:", error);
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Erreur lors du chargement",
      });
    } finally {
      setLoading(false);
    }
  };

  // Récupérer les activités et les soumissions d'un apprenant
  const fetchActivitesByApprenant = async (apprenantId) => {
    setLoading(true);
    try {
      const token = getAuthToken();

      // Récupérer toutes les soumissions de l'apprenant (soumissions simples)
      const soumissionsResponse = await axios.get(
        `${API_URL}/soumissions/${apprenantId}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const soumissions = soumissionsResponse.data.success
        ? soumissionsResponse.data.data
        : [];

      // Récupérer également les soumissions d'activités complètes
      let activiteSoumissions = [];
      try {
        const activiteSoumissionsResponse = await axios.get(
          `${API_URL}/soumissions-activites`,
          {
            headers: { Authorization: `Bearer ${token}` },
            params: { apprenantId: apprenantId },
          },
        );
        if (activiteSoumissionsResponse.data.success) {
          activiteSoumissions = activiteSoumissionsResponse.data.data;
        }
      } catch (err) {
        console.log("Pas de soumissions d'activités complètes");
      }

      // Combiner les deux types de soumissions
      const allSoumissions = [...soumissions, ...activiteSoumissions];

      const activitesData = [];

      for (const soumission of allSoumissions) {
        try {
          // Essayer de récupérer l'activité
          let formationId = soumission.formationId;
          let activiteId = soumission.activiteId;

          if (formationId && activiteId) {
            try {
              const activiteResponse = await axios.get(
                `${API_URL}/formations/${formationId}/activites/${activiteId}`,
                { headers: { Authorization: `Bearer ${token}` } },
              );

              if (activiteResponse.data.success) {
                const activite = activiteResponse.data.data;
                activitesData.push({
                  _id: activite._id,
                  titre: activite.titre,
                  description: activite.description,
                  objectifs: activite.objectifs || [],
                  duree: activite.duree,
                  exercices: activite.exercices || [],
                  totalExercices: activite.exercices?.length || 0,
                  soumission: soumission,
                  estSoumise: true,
                  moyenne: soumission.note || soumission.moyenne,
                  feedback: soumission.feedback || "",
                  dateSoumission: soumission.soumisLe,
                  reponses: soumission.reponse
                    ? [{ reponse: soumission.reponse }]
                    : soumission.reponses || [],
                  statut: soumission.note ? "corrige" : "en_attente",
                  formationId: formationId,
                });
              }
            } catch (err) {
              console.log(
                `Erreur chargement activité ${activiteId}:`,
                err.message,
              );
            }
          }
        } catch (err) {
          console.error("Erreur traitement soumission:", err);
        }
      }

      // Trier par date de soumission
      activitesData.sort(
        (a, b) => new Date(b.dateSoumission) - new Date(a.dateSoumission),
      );

      setActivitesApprenant(activitesData);
    } catch (error) {
      console.error("Erreur chargement activités:", error);
      setMessage({
        type: "error",
        text: "Erreur lors du chargement des activités",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectApprenant = (apprenant) => {
    setSelectedApprenant(apprenant);
    fetchActivitesByApprenant(apprenant._id);
  };

  const handleBackToApprenants = () => {
    setSelectedApprenant(null);
    setActivitesApprenant([]);
  };

  const handleOpenCorrectionModal = (activite) => {
    setSelectedActivite(activite);
    setSelectedSoumission(activite.soumission);
    setCorrectionMoyenne(activite.moyenne?.toString() || "");
    setCorrectionFeedback(activite.feedback || "");

    const notes = {};
    if (activite.reponses) {
      activite.reponses.forEach((reponse, idx) => {
        notes[`ex_${idx}`] = reponse.note?.toString() || "";
      });
    }
    setExercicesNotes(notes);
    setShowCorrectionModal(true);
  };

  const handleCorrigerActivite = async () => {
    if (!correctionMoyenne || correctionMoyenne < 0 || correctionMoyenne > 20) {
      setMessage({
        type: "error",
        text: "La moyenne doit être comprise entre 0 et 20",
      });
      return;
    }

    setSending(true);
    try {
      const token = getAuthToken();

      // Si c'est une soumission d'exercice simple
      if (selectedSoumission && !selectedSoumission.reponses) {
        const response = await axios.put(
          `${API_URL}/soumission/${selectedSoumission._id}/corriger`,
          {
            note: parseFloat(correctionMoyenne),
            feedback: correctionFeedback,
          },
          { headers: { Authorization: `Bearer ${token}` } },
        );

        if (response.data.success) {
          setMessage({
            type: "success",
            text: "Exercice corrigé avec succès !",
          });
        }
      }
      // Si c'est une soumission d'activité complète
      else if (selectedSoumission && selectedSoumission.reponses) {
        const reponsesMisesAJour = selectedActivite.reponses.map(
          (reponse, idx) => ({
            ...reponse,
            note: parseFloat(exercicesNotes[`ex_${idx}`]) || null,
          }),
        );

        const response = await axios.put(
          `${API_URL}/soumettre-activite/${selectedSoumission._id}/corriger`,
          {
            reponses: reponsesMisesAJour,
            moyenne: parseFloat(correctionMoyenne),
            feedback: correctionFeedback,
          },
          { headers: { Authorization: `Bearer ${token}` } },
        );

        if (response.data.success) {
          setMessage({
            type: "success",
            text: "Activité corrigée avec succès !",
          });
        }
      }

      setShowCorrectionModal(false);
      setSelectedSoumission(null);
      setSelectedActivite(null);
      setCorrectionMoyenne("");
      setCorrectionFeedback("");
      setExercicesNotes({});

      await fetchActivitesByApprenant(selectedApprenant._id);

      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Erreur correction:", error);
      setMessage({ type: "error", text: "Erreur lors de la correction" });
    } finally {
      setSending(false);
    }
  };

  const downloadApprenantsPDF = () => {
    if (filteredApprenants.length === 0) {
      setMessage({ type: "error", text: "Aucun apprenant à exporter" });
      return;
    }

    setExporting(true);
    try {
      const stats = {
        total: filteredApprenants.length,
        reussis: filteredApprenants.filter(
          (a) => a.moyenne && parseFloat(a.moyenne) >= 10,
        ).length,
        moyenneGenerale: (
          filteredApprenants
            .filter((a) => a.moyenne)
            .reduce((sum, a) => sum + parseFloat(a.moyenne), 0) /
            filteredApprenants.filter((a) => a.moyenne).length || 0
        ).toFixed(1),
      };

      const printContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Evaluation_${userService || "service"}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 40px; background: #ffffff; }
    .container { max-width: 1200px; margin: 0 auto; }
    .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #122E8E; padding-bottom: 20px; }
    .header h1 { color: #122E8E; margin: 0; font-size: 24px; }
    .info-service { background: #f8f9fa; padding: 15px 20px; margin-bottom: 25px; border-left: 3px solid #122E8E; }
    .stats { display: flex; justify-content: space-between; gap: 15px; margin-bottom: 30px; }
    .stat-card { flex: 1; background: #f8f9fa; padding: 15px; text-align: center; border: 1px solid #e9ecef; }
    .stat-card .value { font-size: 28px; font-weight: 600; color: #122E8E; }
    .stat-card .label { font-size: 11px; color: #6c757d; margin-top: 5px; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th { background: #122E8E; color: white; padding: 12px 10px; font-size: 12px; text-align: left; }
    td { padding: 10px; border-bottom: 1px solid #e9ecef; font-size: 12px; }
    .footer { margin-top: 30px; text-align: center; font-size: 10px; color: #adb5bd; border-top: 1px solid #e9ecef; padding-top: 15px; }
  </style>
</head>
<body>
<div class="container">
  <div class="header">
    <h1>ALGÉRIE POSTE</h1>
    <h2>AP Learning - Rapport d'évaluation</h2>
    <p>Généré le ${new Date().toLocaleDateString("fr-FR")}</p>
  </div>
  <div class="info-service">
    <p><strong>Service :</strong> ${userService || ""}</p>
    <p><strong>Formations :</strong> ${formations.length} formation(s)</p>
  </div>
  <div class="stats">
    <div class="stat-card"><div class="value">${stats.total}</div><div class="label">Apprenants</div></div>
    <div class="stat-card"><div class="value">${stats.reussis}</div><div class="label">Réussite</div></div>
    <div class="stat-card"><div class="value">${stats.moyenneGenerale}</div><div class="label">Moyenne /20</div></div>
  </div>
  <table>
    <thead><tr><th>N°</th><th>Apprenant</th><th>Matricule</th><th>Moyenne</th><th>Activités</th></tr></thead>
    <tbody>
      ${filteredApprenants
        .map(
          (app, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${app.prenom || ""} ${app.nom || ""}</td>
          <td>${app.matricule || "-"}</td>
          <td><strong>${app.moyenne ? app.moyenne + "/20" : "-"}</strong></td>
          <td>${app.activitesSoumises || 0} soumises</td>
        </tr>
      `,
        )
        .join("")}
    </tbody>
  </table>
  <div class="footer"><p>Document généré automatiquement - AP Learning</p></div>
</div>
</body>
</html>`;

      const blob = new Blob([printContent], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Evaluation_${userService || "service"}.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setMessage({ type: "success", text: "Rapport exporté avec succès !" });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Erreur export:", error);
      setMessage({ type: "error", text: "Erreur lors de l'export" });
    } finally {
      setExporting(false);
    }
  };

  useEffect(() => {
    if (searchApprenantTerm) {
      const filtered = apprenants.filter(
        (a) =>
          a.nom?.toLowerCase().includes(searchApprenantTerm.toLowerCase()) ||
          a.prenom?.toLowerCase().includes(searchApprenantTerm.toLowerCase()) ||
          a.matricule
            ?.toLowerCase()
            .includes(searchApprenantTerm.toLowerCase()),
      );
      setFilteredApprenants(filtered);
    } else {
      setFilteredApprenants(apprenants);
    }
  }, [searchApprenantTerm, apprenants]);

  useEffect(() => {
    if (
      currentUser &&
      (currentUser.role === "formateur" ||
        currentUser.role === "formateur-etab")
    ) {
      fetchFormateurData();
    } else if (currentUser) {
      setLoading(false);
    }
  }, [currentUser]);

  if (loading && !selectedApprenant) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#0055a2]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              if (selectedApprenant) handleBackToApprenants();
              else navigate("/formateur");
            }}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-800">
              {selectedApprenant
                ? `Activités de ${selectedApprenant.prenom} ${selectedApprenant.nom}`
                : "Évaluations des apprenants"}
            </h1>
            {!selectedApprenant && userService && (
              <p className="text-sm text-gray-500 mt-1">
                Service {userService} • {filteredApprenants.length} apprenant(s)
              </p>
            )}
          </div>
        </div>
      </div>

      <main className="p-6">
        {message && (
          <div
            className={`mb-4 p-3 rounded-lg ${message.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}
          >
            {message.text}
          </div>
        )}

        {/* Carte du service */}
        {!selectedApprenant && userService && (
          <div className="mb-6 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-xl p-5 border border-indigo-100">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-xl shadow-sm">
                <Building2 size={24} className="text-indigo-600" />
              </div>
              <div>
                <p className="text-xs text-indigo-600 font-medium">
                  Mon service
                </p>
                <h2 className="text-xl font-bold text-gray-800">
                  {userService}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {formations.length} formation(s) • {apprenants.length}{" "}
                  apprenant(s)
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Liste des apprenants */}
        {!selectedApprenant && (
          <>
            <div className="mb-4 flex justify-between items-center flex-wrap gap-3">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Rechercher un apprenant..."
                  value={searchApprenantTerm}
                  onChange={(e) => setSearchApprenantTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0055a2]"
                />
              </div>
              <button
                onClick={downloadApprenantsPDF}
                disabled={exporting || filteredApprenants.length === 0}
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-medium hover:bg-red-700 transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {exporting ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Download size={16} />
                )}
                {exporting ? "Génération..." : "Exporter PDF"}
              </button>
            </div>

            {filteredApprenants.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-xl">
                <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  Aucun apprenant trouvé
                </h3>
                <p className="text-gray-500">
                  Aucun apprenant n'est affecté à votre service.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredApprenants.map((apprenant) => (
                  <div
                    key={apprenant._id}
                    onClick={() => handleSelectApprenant(apprenant)}
                    className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <Users size={20} className="text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">
                          {apprenant.prenom} {apprenant.nom}
                        </h3>
                        <p className="text-xs text-gray-400">
                          {apprenant.matricule || "Pas de matricule"}
                        </p>
                      </div>
                    </div>
                    {apprenant.moyenne ? (
                      <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-100">
                        <span className="text-sm text-gray-500">
                          Moyenne générale
                        </span>
                        <span className="font-bold text-lg text-gray-800">
                          {apprenant.moyenne}/20
                        </span>
                      </div>
                    ) : (
                      <div className="mt-3 pt-3 border-t border-gray-100 text-center text-gray-400 text-sm">
                        Non évalué
                      </div>
                    )}
                    {apprenant.mention && (
                      <div
                        className={`mt-2 text-center text-xs font-medium ${apprenant.mention.color} py-1 rounded-lg`}
                      >
                        {apprenant.mention.icon} {apprenant.mention.text}
                      </div>
                    )}
                    <div className="flex items-center justify-end mt-3">
                      <span className="text-[#0055a2] text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                        Voir les activités <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Activités de l'apprenant sélectionné */}
        {selectedApprenant && (
          <>
            <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Users size={20} className="text-blue-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    {selectedApprenant.prenom} {selectedApprenant.nom}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {selectedApprenant.matricule || "Pas de matricule"} •{" "}
                    {selectedApprenant.email || "Pas d'email"}
                  </p>
                </div>
              </div>
              {selectedApprenant.moyenne && (
                <div className="mt-3 flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">
                    Moyenne générale
                  </span>
                  <span className="font-bold text-xl text-blue-600">
                    {selectedApprenant.moyenne}/20
                  </span>
                  {selectedApprenant.mention && (
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${selectedApprenant.mention.color}`}
                    >
                      {selectedApprenant.mention.icon}{" "}
                      {selectedApprenant.mention.text}
                    </span>
                  )}
                </div>
              )}
            </div>

            {activitesApprenant.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-xl">
                <Activity className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">
                  Aucune activité soumise par cet apprenant
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {activitesApprenant.map((activite, idx) => (
                  <div
                    key={activite._id}
                    className="bg-white rounded-xl border border-gray-200 overflow-hidden"
                  >
                    <div className="bg-gradient-to-r from-gray-50 to-white px-5 py-3 border-b border-gray-100">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-bold text-blue-600">
                            {idx + 1}
                          </div>
                          <h3 className="font-semibold text-gray-800">
                            {activite.titre}
                          </h3>
                        </div>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${activite.statut === "corrige" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}
                        >
                          {activite.statut === "corrige"
                            ? "Corrigée"
                            : "En attente"}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        {activite.description}
                      </p>
                    </div>

                    <div className="p-4">
                      <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm font-medium text-blue-800 mb-2">
                          📝 Réponses de l'apprenant :
                        </p>
                        {activite.reponses &&
                          activite.reponses.map((reponse, repIdx) => (
                            <div
                              key={repIdx}
                              className="mt-2 p-2 bg-white rounded border border-gray-200"
                            >
                              <p className="text-xs font-medium text-gray-500">
                                Exercice {repIdx + 1}
                              </p>
                              <p className="text-sm text-gray-700 mt-1 whitespace-pre-wrap">
                                {reponse.reponse || reponse}
                              </p>
                              {reponse.note && (
                                <p className="text-xs text-green-600 mt-1">
                                  Note: {reponse.note}/20
                                </p>
                              )}
                            </div>
                          ))}
                      </div>

                      {activite.moyenne && (
                        <div className="mb-3 p-2 bg-green-50 rounded-lg">
                          <span className="font-medium">Moyenne: </span>
                          <span className="font-bold text-green-700">
                            {activite.moyenne.toFixed(1)}/20
                          </span>
                        </div>
                      )}

                      {activite.feedback && (
                        <div className="mb-3 p-3 bg-purple-50 rounded-lg">
                          <p className="text-xs text-purple-600 mb-1">
                            💬 Feedback :
                          </p>
                          <p className="text-sm text-purple-700">
                            {activite.feedback}
                          </p>
                        </div>
                      )}

                      <button
                        onClick={() => handleOpenCorrectionModal(activite)}
                        className="mt-2 px-4 py-2 bg-[#0055a2] text-white rounded-lg text-sm hover:bg-[#003d7a] flex items-center gap-2"
                      >
                        <Star size={14} />
                        {activite.statut === "corrige"
                          ? "Modifier la correction"
                          : "Corriger"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* Modal de correction */}
      {showCorrectionModal && selectedActivite && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-auto">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-xl max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white">
              <h3 className="text-lg font-semibold text-gray-800">
                Corriger - {selectedActivite.titre}
              </h3>
              <button
                onClick={() => setShowCorrectionModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-700 mb-3">
                  📝 Réponses de l'apprenant :
                </h4>
                {selectedActivite.reponses &&
                  selectedActivite.reponses.map((reponse, idx) => (
                    <div
                      key={idx}
                      className="mb-3 p-3 bg-white rounded border border-gray-200"
                    >
                      <p className="text-sm font-medium text-gray-700">
                        Exercice {idx + 1}
                      </p>
                      <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap">
                        {reponse.reponse || reponse}
                      </p>
                      <div className="mt-2">
                        <label className="text-xs text-gray-500">
                          Note /20 :
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max="20"
                          value={exercicesNotes[`ex_${idx}`] || ""}
                          onChange={(e) =>
                            setExercicesNotes({
                              ...exercicesNotes,
                              [`ex_${idx}`]: e.target.value,
                            })
                          }
                          className="ml-2 w-20 px-2 py-1 border rounded-lg text-sm"
                        />
                      </div>
                    </div>
                  ))}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Moyenne générale de l'activité /20 *
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="20"
                  value={correctionMoyenne}
                  onChange={(e) => setCorrectionMoyenne(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0055a2]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Feedback global (optionnel)
                </label>
                <textarea
                  value={correctionFeedback}
                  onChange={(e) => setCorrectionFeedback(e.target.value)}
                  rows="4"
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0055a2]"
                  placeholder="Commentaires pour l'apprenant..."
                />
              </div>
            </div>

            <div className="p-5 border-t border-gray-200 bg-gray-50 rounded-b-2xl flex gap-3">
              <button
                onClick={() => setShowCorrectionModal(false)}
                className="flex-1 py-2.5 bg-white border border-gray-300 rounded-xl text-sm font-medium hover:bg-gray-100"
              >
                Annuler
              </button>
              <button
                onClick={handleCorrigerActivite}
                disabled={sending}
                className="flex-1 py-2.5 bg-[#0055a2] text-white rounded-xl text-sm font-medium hover:bg-[#003d7a] flex items-center justify-center gap-2"
              >
                {sending ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Send size={16} />
                )}
                {sending ? "Envoi..." : "Enregistrer la correction"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FormateurEvaluations;
