// frontend/src/pages/FormateurEvaluations.js - Version avec soumissions d'activités complètes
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
} from "lucide-react";

const FormateurEvaluations = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [formations, setFormations] = useState([]);
  const [filteredFormations, setFilteredFormations] = useState([]);
  const [selectedFormation, setSelectedFormation] = useState(null);
  const [apprenantsList, setApprenantsList] = useState([]);
  const [filteredApprenants, setFilteredApprenants] = useState([]);
  const [selectedApprenant, setSelectedApprenant] = useState(null);
  const [activitesApprenant, setActivitesApprenant] = useState([]);
  const [searchApprenantTerm, setSearchApprenantTerm] = useState("");
  const [searchFormationTerm, setSearchFormationTerm] = useState("");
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

  // Récupérer les formations du formateur
  const fetchFormationsByAffectations = async () => {
    try {
      const token = getAuthToken();
      const userId = currentUser?._id || currentUser?.id;

      const affectationsResponse = await axios.get(`${API_URL}/affectations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (affectationsResponse.data.success) {
        const userAffectations = affectationsResponse.data.data.filter(
          (affectation) => affectation.userId === userId,
        );

        const formationsResponse = await axios.get(`${API_URL}/formations`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (formationsResponse.data.success) {
          const allFormations = formationsResponse.data.data;
          const formationIds = userAffectations.map((a) => a.formationId);
          const userFormations = allFormations.filter((formation) =>
            formationIds.includes(formation._id),
          );
          setFormations(userFormations);
          setFilteredFormations(userFormations);
        }
      }
    } catch (error) {
      console.error("Erreur chargement:", error);
    } finally {
      setLoading(false);
    }
  };

  // Récupérer les apprenants inscrits à une formation
  const fetchApprenantsByFormation = async (formationId) => {
    setLoading(true);
    try {
      const token = getAuthToken();

      const affectationsResponse = await axios.get(`${API_URL}/affectations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Récupérer les soumissions d'activités pour cette formation
      const soumissionsResponse = await axios.get(
        `${API_URL}/formations/${formationId}/soumissions-activites`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const soumissions = soumissionsResponse.data.success
        ? soumissionsResponse.data.data
        : [];

      if (affectationsResponse.data.success) {
        const apprenantsAffectes = affectationsResponse.data.data.filter(
          (affectation) =>
            affectation.formationId === formationId &&
            affectation.userType === "apprenants",
        );

        const apprenantsAvecNotes = [];

        for (const affectation of apprenantsAffectes) {
          const apprenantId = affectation.userId;

          let apprenantNom = "Apprenant";
          let apprenantEmail = "";
          let apprenantMatricule = "";

          try {
            const usersResponse = await axios.get(
              `${API_URL}/users/${apprenantId}`,
              {
                headers: { Authorization: `Bearer ${token}` },
              },
            );
            if (usersResponse.data.success && usersResponse.data.data) {
              const user = usersResponse.data.data;
              apprenantNom =
                `${user.prenom || ""} ${user.nom || ""}`.trim() ||
                user.email ||
                "Apprenant";
              apprenantEmail = user.email || "";
              apprenantMatricule = user.matricule || "";
            }
          } catch (err) {
            console.log(`Erreur récupération infos pour ${apprenantId}`);
          }

          // Filtrer les soumissions de cet apprenant
          const soumissionsApprenant = soumissions.filter(
            (s) => s.apprenantId === apprenantId,
          );

          let totalMoyennes = 0;
          let activitesSoumises = 0;

          soumissionsApprenant.forEach((soumission) => {
            if (soumission.moyenne && soumission.moyenne > 0) {
              totalMoyennes += soumission.moyenne;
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

          apprenantsAvecNotes.push({
            id: apprenantId,
            nom: apprenantNom,
            email: apprenantEmail,
            matricule: apprenantMatricule,
            moyenne: moyenneGenerale,
            mention: mention,
            activitesSoumises: activitesSoumises,
          });
        }

        apprenantsAvecNotes.sort((a, b) => {
          if (!a.moyenne) return 1;
          if (!b.moyenne) return -1;
          return parseFloat(b.moyenne) - parseFloat(a.moyenne);
        });

        setApprenantsList(apprenantsAvecNotes);
        setFilteredApprenants(apprenantsAvecNotes);
      }
    } catch (error) {
      console.error("Erreur chargement apprenants:", error);
      setMessage({
        type: "error",
        text: "Erreur lors du chargement des apprenants",
      });
    } finally {
      setLoading(false);
    }
  };

  // Récupérer les activités et les soumissions d'un apprenant
  const fetchActivitesByApprenant = async (formationId, apprenantId) => {
    setLoading(true);
    try {
      const token = getAuthToken();

      // Récupérer les activités de la formation
      const activitesResponse = await axios.get(
        `${API_URL}/formations/${formationId}/activites`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      // Récupérer les soumissions d'activités de l'apprenant
      const soumissionsResponse = await axios.get(
        `${API_URL}/formations/${formationId}/soumissions-activites/${apprenantId}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const soumissionsMap = {};
      if (soumissionsResponse.data.success) {
        soumissionsResponse.data.data.forEach((s) => {
          soumissionsMap[s.activiteId] = s;
        });
      }

      const activitesAvecSoumissions = [];

      for (const activite of activitesResponse.data.success
        ? activitesResponse.data.data
        : []) {
        const soumission = soumissionsMap[activite._id];

        activitesAvecSoumissions.push({
          _id: activite._id,
          titre: activite.titre,
          description: activite.description,
          objectifs: activite.objectifs || [],
          duree: activite.duree,
          exercices: activite.exercices || [],
          totalExercices: activite.exercices?.length || 0,
          soumission: soumission,
          estSoumise: !!soumission,
          moyenne: soumission?.moyenne,
          feedback: soumission?.feedback,
          dateSoumission: soumission?.soumisLe,
          reponses: soumission?.reponses || [],
          statut: soumission?.statut || "non_soumis",
        });
      }

      setActivitesApprenant(activitesAvecSoumissions);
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

  const handleSelectFormation = (formation) => {
    setSelectedFormation(formation);
    setSelectedApprenant(null);
    setApprenantsList([]);
    fetchApprenantsByFormation(formation._id);
  };

  const handleSelectApprenant = (apprenant) => {
    setSelectedApprenant(apprenant);
    fetchActivitesByApprenant(selectedFormation._id, apprenant.id);
  };

  const handleBackToFormations = () => {
    setSelectedFormation(null);
    setSelectedApprenant(null);
    setApprenantsList([]);
    setActivitesApprenant([]);
    setSearchApprenantTerm("");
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

    // Initialiser les notes des exercices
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

      // Mettre à jour les réponses avec les notes individuelles
      const reponsesMisesAJour = selectedActivite.reponses.map(
        (reponse, idx) => ({
          ...reponse,
          note: parseFloat(exercicesNotes[`ex_${idx}`]) || null,
        }),
      );

      const response = await axios.put(
        `${API_URL}/formations/${selectedFormation._id}/soumettre-activite/${selectedSoumission._id}/corriger`,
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
        setShowCorrectionModal(false);
        setSelectedSoumission(null);
        setSelectedActivite(null);
        setCorrectionMoyenne("");
        setCorrectionFeedback("");
        setExercicesNotes({});

        await fetchActivitesByApprenant(
          selectedFormation._id,
          selectedApprenant.id,
        );
        await fetchApprenantsByFormation(selectedFormation._id);
      } else {
        setMessage({ type: "error", text: "Erreur lors de la correction" });
      }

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

      const formationDate = selectedFormation?.dateDebut
        ? new Date(selectedFormation.dateDebut).toLocaleDateString("fr-FR")
        : "Non définie";

      const printContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Liste_apprenants_${selectedFormation?.titre || "formation"}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 40px; background: #ffffff; }
    .container { max-width: 1200px; margin: 0 auto; }
    .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #122E8E; padding-bottom: 20px; }
    .header h1 { color: #122E8E; margin: 0; font-size: 24px; }
    .header h2 { color: #5a6c7e; margin: 8px 0 5px; font-size: 18px; }
    .info-formation { background: #f8f9fa; padding: 15px 20px; margin-bottom: 25px; border-left: 3px solid #122E8E; }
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
  <div class="info-formation">
    <p><strong>Formation :</strong> ${selectedFormation?.titre || ""}</p>
    <p><strong>Domaine :</strong> ${selectedFormation?.domaine || ""}</p>
    <p><strong>Date de début :</strong> ${formationDate}</p>
  </div>
  <div class="stats">
    <div class="stat-card"><div class="value">${stats.total}</div><div class="label">Apprenants</div></div>
    <div class="stat-card"><div class="value">${stats.reussis}</div><div class="label">Réussite</div></div>
    <div class="stat-card"><div class="value">${stats.moyenneGenerale}</div><div class="label">Moyenne /20</div></div>
  </div>
  <table>
    <thead><tr><th>N°</th><th>Apprenant</th><th>Moyenne</th><th>Activités</th></tr></thead>
    <tbody>
      ${filteredApprenants
        .map(
          (app, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${app.nom}</td>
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
      link.download = `Liste_apprenants_${selectedFormation?.titre || "formation"}.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setMessage({ type: "success", text: "Liste exportée avec succès !" });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Erreur export:", error);
      setMessage({ type: "error", text: "Erreur lors de l'export" });
    } finally {
      setExporting(false);
    }
  };

  useEffect(() => {
    const filtered = formations.filter(
      (formation) =>
        formation.titre
          ?.toLowerCase()
          .includes(searchFormationTerm.toLowerCase()) ||
        formation.domaine
          ?.toLowerCase()
          .includes(searchFormationTerm.toLowerCase()),
    );
    setFilteredFormations(filtered);
  }, [searchFormationTerm, formations]);

  useEffect(() => {
    const filtered = apprenantsList.filter((apprenant) =>
      apprenant.nom?.toLowerCase().includes(searchApprenantTerm.toLowerCase()),
    );
    setFilteredApprenants(filtered);
  }, [searchApprenantTerm, apprenantsList]);

  useEffect(() => {
    if (
      currentUser &&
      (currentUser.role === "formateur" ||
        currentUser.role === "formateur-etab")
    ) {
      fetchFormationsByAffectations();
    } else if (currentUser) {
      setLoading(false);
    }
  }, [currentUser]);

  const getStatutBadge = (formation) => {
    if (formation.statut === "inactif") {
      return (
        <span className="px-2 py-1 bg-gray-100 text-gray-500 rounded-full text-xs font-medium flex items-center gap-1">
          <Power size={12} /> Inactif
        </span>
      );
    }
    return (
      <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium flex items-center gap-1">
        <Clock size={12} /> Actif
      </span>
    );
  };

  if (loading && !selectedFormation) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#0055a2]"></div>
      </div>
    );
  }

  if (
    currentUser?.role !== "formateur" &&
    currentUser?.role !== "formateur-etab"
  ) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="text-center">
          <Users size={64} className="mx-auto text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold text-gray-700 mb-2">
            Accès non autorisé
          </h2>
          <p className="text-gray-500">
            Cette page est réservée aux formateurs.
          </p>
        </div>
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
              else if (selectedFormation) handleBackToFormations();
              else navigate("/formateur");
            }}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-800">
              {selectedApprenant
                ? `Activités de ${selectedApprenant.nom}`
                : selectedFormation
                  ? `Apprenants - ${selectedFormation.titre}`
                  : "Évaluations des apprenants"}
            </h1>
          </div>
        </div>
      </div>

      <main className="p-6">
        {message && (
          <div
            className={`mb-4 p-3 rounded-lg ${message.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}
          >
            {message.text}
          </div>
        )}

        {!selectedFormation && (
          <>
            <div className="mb-6">
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Rechercher une formation..."
                  value={searchFormationTerm}
                  onChange={(e) => setSearchFormationTerm(e.target.value)}
                  className="w-full md:w-96 pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0055a2]"
                />
              </div>
            </div>
            {filteredFormations.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-xl">
                <Target className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  Aucune formation trouvée
                </h3>
                <p className="text-gray-500">
                  Aucune formation ne vous a été affectée en tant que formateur.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredFormations.map((formation) => (
                  <div
                    key={formation._id}
                    onClick={() => handleSelectFormation(formation)}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all cursor-pointer group"
                  >
                    <div className="relative h-32 overflow-hidden bg-gradient-to-r from-[#0055a2] to-[#0077e6]">
                      <div className="absolute inset-0 bg-black/20"></div>
                      <div className="absolute top-4 right-4">
                        {getStatutBadge(formation)}
                      </div>
                      <div className="absolute bottom-4 left-4">
                        <span className="inline-block px-2 py-1 bg-white/20 backdrop-blur-sm rounded-lg text-xs text-white font-medium">
                          {formation.domaine}
                        </span>
                      </div>
                    </div>
                    <div className="p-5">
                      <h3 className="text-xl font-bold text-gray-800 mb-2">
                        {formation.titre}
                      </h3>
                      <p className="text-sm text-gray-500 mb-4 line-clamp-2">
                        {formation.description}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                        <div className="flex items-center gap-1">
                          <Calendar size={14} />
                          <span>
                            Début:{" "}
                            {formation.dateDebut
                              ? new Date(
                                  formation.dateDebut,
                                ).toLocaleDateString("fr-FR")
                              : "Flexible"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock size={14} />
                          <span>{formation.duree}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-end">
                        <span className="text-[#0055a2] font-medium text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                          Voir les apprenants <ArrowRight size={14} />
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {selectedFormation && !selectedApprenant && (
          <>
            <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
              <h2 className="text-lg font-semibold text-gray-800">
                {selectedFormation.titre}
              </h2>
              <p className="text-sm text-gray-500">
                {selectedFormation.description}
              </p>
            </div>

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
                  Aucun apprenant n'est inscrit à cette formation.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredApprenants.map((apprenant) => (
                  <div
                    key={apprenant.id}
                    onClick={() => handleSelectApprenant(apprenant)}
                    className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <Users size={20} className="text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">
                          {apprenant.nom}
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

        {selectedApprenant && (
          <>
            <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Users size={20} className="text-blue-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    {selectedApprenant.nom}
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
                  Aucune activité trouvée pour cette formation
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
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            activite.statut === "corrige"
                              ? "bg-green-100 text-green-700"
                              : activite.estSoumise
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {activite.statut === "corrige"
                            ? "Corrigée"
                            : activite.estSoumise
                              ? "En attente"
                              : "Non soumise"}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        {activite.description}
                      </p>
                    </div>

                    <div className="p-4">
                      {activite.estSoumise ? (
                        <>
                          <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                            <p className="text-sm font-medium text-blue-800 mb-2">
                              📝 Réponses de l'apprenant :
                            </p>
                            {activite.reponses.map((reponse, repIdx) => (
                              <div
                                key={repIdx}
                                className="mt-2 p-2 bg-white rounded border border-gray-200"
                              >
                                <p className="text-xs font-medium text-gray-500">
                                  Exercice {repIdx + 1}: {reponse.exerciceTitre}
                                </p>
                                <p className="text-sm text-gray-700 mt-1">
                                  {reponse.reponse}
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
                        </>
                      ) : (
                        <div className="text-center py-8 text-gray-400">
                          <Clock
                            size={32}
                            className="mx-auto mb-2 opacity-50"
                          />
                          <p className="text-sm">
                            Activité non encore soumise par l'apprenant
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* Modal de correction d'activité */}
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
                {selectedActivite.reponses.map((reponse, idx) => (
                  <div
                    key={idx}
                    className="mb-3 p-3 bg-white rounded border border-gray-200"
                  >
                    <p className="text-sm font-medium text-gray-700">
                      Exercice {idx + 1}: {reponse.exerciceTitre}
                    </p>
                    <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap">
                      {reponse.reponse}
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
                  placeholder="Commentaires pour l'apprenant sur l'ensemble de l'activité..."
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
