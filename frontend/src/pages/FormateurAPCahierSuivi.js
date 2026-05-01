// frontend/src/pages/FormateurAPCahierSuivi.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ChevronLeft,
  CheckCircle,
  AlertCircle,
  Users,
  Search,
  Loader2,
  BookOpen,
  Plus,
  Trash2,
  ArrowRight,
  Download,
  CalendarCheck,
  Save,
} from "lucide-react";

const FormateurAPCahierSuivi = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [formations, setFormations] = useState([]);
  const [filteredFormations, setFilteredFormations] = useState([]);
  const [searchFormationTerm, setSearchFormationTerm] = useState("");
  const [selectedFormation, setSelectedFormation] = useState(null);
  const [apprenantsList, setApprenantsList] = useState([]);
  const [filteredApprenants, setFilteredApprenants] = useState([]);
  const [searchApprenantTerm, setSearchApprenantTerm] = useState("");
  const [selectedApprenant, setSelectedApprenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [activeTab, setActiveTab] = useState("presences");
  const [exporting, setExporting] = useState(false);
  const [saving, setSaving] = useState(false);

  const [cahierData, setCahierData] = useState({
    id: null,
    apprenant: { nom: "", prenom: "", email: "", matricule: "" },
    presences: [],
    competences: [
      { id: 1, nom: "Maîtrise des concepts de base", acquis: false, niveau: 0 },
      { id: 2, nom: "Capacité d'analyse", acquis: false, niveau: 0 },
      { id: 3, nom: "Travail en équipe", acquis: false, niveau: 0 },
      { id: 4, nom: "Communication", acquis: false, niveau: 0 },
      { id: 5, nom: "Résolution de problèmes", acquis: false, niveau: 0 },
      { id: 6, nom: "Autonomie", acquis: false, niveau: 0 },
    ],
    objectifs: [],
    observations: "",
  });

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
  const getAuthToken = () => localStorage.getItem("token");
  const accentColor = "#122E8E";

  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser");
    if (!savedUser) {
      navigate("/login");
      return;
    }
    const user = JSON.parse(savedUser);
    setCurrentUser(user);
  }, [navigate]);

  // Récupérer les formations
  const fetchFormationsByAffectations = async () => {
    try {
      setLoading(true);
      const token = getAuthToken();
      const userId = currentUser?._id || currentUser?.id;

      if (!token || !userId) {
        setFormations([]);
        setFilteredFormations([]);
        setLoading(false);
        return;
      }

      const affectationsResponse = await axios.get(`${API_URL}/affectations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!affectationsResponse.data.success) {
        setFormations([]);
        setFilteredFormations([]);
        setLoading(false);
        return;
      }

      const allAffectations = affectationsResponse.data.data;

      const userAffectations = allAffectations.filter(
        (affectation) => String(affectation.userId) === String(userId),
      );

      if (userAffectations.length === 0) {
        setFormations([]);
        setFilteredFormations([]);
        setLoading(false);
        return;
      }

      const formationIds = [
        ...new Set(userAffectations.map((a) => a.formationId)),
      ];

      const formationsResponse = await axios.get(`${API_URL}/formations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!formationsResponse.data.success) {
        setFormations([]);
        setFilteredFormations([]);
        setLoading(false);
        return;
      }

      const allFormations = formationsResponse.data.data;
      const userFormations = allFormations.filter((formation) =>
        formationIds.includes(formation._id),
      );

      const formationsAvecSemaines = userFormations.map((formation) => {
        let nbSemaines = 12;
        if (formation.duree) {
          const dureeMatch = formation.duree.match(/(\d+)/);
          if (dureeMatch) {
            nbSemaines = parseInt(dureeMatch[1]) * 4;
          }
        }
        return { ...formation, totalSemaines: nbSemaines };
      });

      setFormations(formationsAvecSemaines);
      setFilteredFormations(formationsAvecSemaines);
    } catch (error) {
      console.error("Erreur:", error);
      setFormations([]);
      setFilteredFormations([]);
    } finally {
      setLoading(false);
    }
  };

  // Récupérer les apprenants
  const fetchApprenantsByFormation = async (formationId) => {
    setLoading(true);
    try {
      const token = getAuthToken();
      const affectationsResponse = await axios.get(`${API_URL}/affectations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (affectationsResponse.data.success) {
        const allAffectations = affectationsResponse.data.data;

        const apprenantsAffectes = allAffectations.filter(
          (affectation) =>
            String(affectation.formationId) === String(formationId) &&
            (affectation.userType === "apprenants" ||
              affectation.userType === "apprenant" ||
              affectation.userType === "user"),
        );

        const apprenantsAvecInfos = [];

        for (const affectation of apprenantsAffectes) {
          const apprenantId = affectation.userId;
          let apprenantNom = affectation.userNom || "Apprenant";
          let apprenantPrenom = "";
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
              apprenantNom = user.nom || apprenantNom;
              apprenantPrenom = user.prenom || "";
              apprenantEmail = user.email || "";
              apprenantMatricule = user.matricule || "";
            }
          } catch (err) {}

          apprenantsAvecInfos.push({
            id: apprenantId,
            nom: apprenantNom,
            prenom: apprenantPrenom,
            email: apprenantEmail,
            matricule: apprenantMatricule,
          });
        }

        setApprenantsList(apprenantsAvecInfos);
        setFilteredApprenants(apprenantsAvecInfos);
      }
    } catch (error) {
      console.error("Erreur:", error);
    } finally {
      setLoading(false);
    }
  };

  // Charger les données sauvegardées
  const loadSavedData = async (formationId, apprenantId) => {
    try {
      const token = getAuthToken();
      const response = await axios.get(
        `${API_URL}/cahier-suivi/formateur/${formationId}/${apprenantId}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.data.success && response.data.data) {
        const data = response.data.data;
        setCahierData((prev) => ({
          ...prev,
          id: data._id,
          presences: data.presences || prev.presences,
          competences: data.competences || prev.competences,
          objectifs: data.objectifs || prev.objectifs,
          observations: data.observations || prev.observations,
        }));
      }
    } catch (error) {
      console.log("Aucune donnée existante");
    }
  };

  // Sauvegarde manuelle avec bouton
  const handleSave = async () => {
    if (!selectedFormation || !selectedApprenant) {
      setMessage({ type: "error", text: "Sélectionnez d'abord un apprenant" });
      setTimeout(() => setMessage(null), 2000);
      return;
    }

    setSaving(true);
    try {
      const token = getAuthToken();
      const payload = {
        formationId: selectedFormation._id,
        formationTitre: selectedFormation.titre,
        apprenantId: selectedApprenant.id,
        apprenantNom: cahierData.apprenant.nom,
        apprenantPrenom: cahierData.apprenant.prenom,
        apprenantEmail: cahierData.apprenant.email,
        apprenantMatricule: cahierData.apprenant.matricule,
        tauxPresence: tauxPresence(),
        presences: cahierData.presences,
        competences: cahierData.competences,
        objectifs: cahierData.objectifs,
        observations: cahierData.observations,
      };

      const response = await axios.post(
        `${API_URL}/cahier-suivi/formateur/save`,
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (response.data.success) {
        setMessage({ type: "success", text: "✓ Données enregistrées !" });
        setTimeout(() => setMessage(null), 2000);
      }
    } catch (error) {
      console.error("Save error:", error);
      setMessage({ type: "error", text: "Erreur lors de l'enregistrement" });
      setTimeout(() => setMessage(null), 2000);
    } finally {
      setSaving(false);
    }
  };

  // Auto-save (silencieux)
  const autoSave = async () => {
    if (!selectedFormation || !selectedApprenant) return;
    try {
      const token = getAuthToken();
      await axios.post(
        `${API_URL}/cahier-suivi/formateur/save`,
        {
          formationId: selectedFormation._id,
          formationTitre: selectedFormation.titre,
          apprenantId: selectedApprenant.id,
          apprenantNom: cahierData.apprenant.nom,
          apprenantPrenom: cahierData.apprenant.prenom,
          apprenantEmail: cahierData.apprenant.email,
          apprenantMatricule: cahierData.apprenant.matricule,
          tauxPresence: tauxPresence(),
          presences: cahierData.presences,
          competences: cahierData.competences,
          objectifs: cahierData.objectifs,
          observations: cahierData.observations,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );
    } catch (error) {}
  };

  // Auto-save périodique (toutes les 5 secondes)
  useEffect(() => {
    const intervalId = setInterval(() => {
      autoSave();
    }, 5000);
    return () => clearInterval(intervalId);
  }, [
    cahierData.presences,
    cahierData.competences,
    cahierData.objectifs,
    cahierData.observations,
    selectedFormation,
    selectedApprenant,
  ]);

  // Sauvegarde au changement d'onglet
  useEffect(() => {
    if (selectedApprenant) {
      autoSave();
    }
  }, [activeTab]);

  // Générer les semaines (Dimanche à Jeudi)
  const genererSemaines = (dureeMois, dateDebut) => {
    const nbSemaines = dureeMois * 4;
    const startDate = dateDebut ? new Date(dateDebut) : new Date();
    const semainesGenerees = [];

    const firstDay = new Date(startDate);
    const dayOfWeek = firstDay.getDay();
    if (dayOfWeek !== 0) {
      firstDay.setDate(firstDay.getDate() - dayOfWeek);
    }

    for (let i = 0; i < nbSemaines; i++) {
      const semaineStart = new Date(firstDay);
      semaineStart.setDate(firstDay.getDate() + i * 7);
      const semaineEnd = new Date(semaineStart);
      semaineEnd.setDate(semaineStart.getDate() + 4);

      const jours = [];
      const joursSemaine = ["Dim", "Lun", "Mar", "Mer", "Jeu"];
      for (let j = 0; j < 5; j++) {
        const jourDate = new Date(semaineStart);
        jourDate.setDate(semaineStart.getDate() + j);
        jours.push({
          nom: joursSemaine[j],
          date: jourDate.toISOString().split("T")[0],
          present: false,
        });
      }

      semainesGenerees.push({
        id: i + 1,
        numero: i + 1,
        dateDebut: semaineStart.toISOString().split("T")[0],
        dateFin: semaineEnd.toISOString().split("T")[0],
        jours: jours,
      });
    }

    setCahierData((prev) => ({ ...prev, presences: semainesGenerees }));
  };

  const tauxPresence = () => {
    let totalJours = 0;
    let presents = 0;
    cahierData.presences.forEach((semaine) => {
      semaine.jours.forEach((jour) => {
        totalJours++;
        if (jour.present) presents++;
      });
    });
    return totalJours > 0 ? Math.round((presents / totalJours) * 100) : 0;
  };

  // Sélectionner/déselectionner toute une semaine
  const toggleSemaineComplete = (semaineId) => {
    setCahierData((prev) => ({
      ...prev,
      presences: prev.presences.map((s) =>
        s.id === semaineId
          ? {
              ...s,
              jours: s.jours.map((j) => ({
                ...j,
                present: !s.jours.every((jj) => jj.present),
              })),
            }
          : s,
      ),
    }));
  };

  const handleSelectFormation = (formation) => {
    setSelectedFormation(formation);
    setSelectedApprenant(null);
    const dureeMois = parseInt(formation.duree?.match(/(\d+)/)?.[1]) || 3;
    genererSemaines(dureeMois, formation.dateDebut);
    fetchApprenantsByFormation(formation._id);
  };

  const handleSelectApprenant = async (apprenant) => {
    setSelectedApprenant(apprenant);
    setCahierData((prev) => ({
      ...prev,
      apprenant: {
        nom: apprenant.nom,
        prenom: apprenant.prenom,
        email: apprenant.email,
        matricule: apprenant.matricule,
      },
    }));
    await loadSavedData(selectedFormation._id, apprenant.id);
  };

  const handleBackToFormations = () => {
    setSelectedFormation(null);
    setSelectedApprenant(null);
    setApprenantsList([]);
  };

  const handleBackToApprenants = () => {
    handleSave();
    setSelectedApprenant(null);
  };

  const toggleJourPresence = (semaineId, jourIndex) => {
    setCahierData((prev) => ({
      ...prev,
      presences: prev.presences.map((s) =>
        s.id === semaineId
          ? {
              ...s,
              jours: s.jours.map((j, idx) =>
                idx === jourIndex ? { ...j, present: !j.present } : j,
              ),
            }
          : s,
      ),
    }));
  };

  const toggleCompetence = (compId) => {
    setCahierData((prev) => ({
      ...prev,
      competences: prev.competences.map((c) =>
        c.id === compId ? { ...c, acquis: !c.acquis } : c,
      ),
    }));
  };

  const updateCompetenceNiveau = (compId, niveau) => {
    setCahierData((prev) => ({
      ...prev,
      competences: prev.competences.map((c) =>
        c.id === compId ? { ...c, niveau: niveau } : c,
      ),
    }));
  };

  const addObjectif = () => {
    setCahierData((prev) => ({
      ...prev,
      objectifs: [...prev.objectifs, { id: Date.now(), texte: "" }],
    }));
  };

  const updateObjectif = (id, texte) => {
    setCahierData((prev) => ({
      ...prev,
      objectifs: prev.objectifs.map((o) =>
        o.id === id ? { ...o, texte: texte } : o,
      ),
    }));
  };

  const deleteObjectif = (id) => {
    setCahierData((prev) => ({
      ...prev,
      objectifs: prev.objectifs.filter((o) => o.id !== id),
    }));
  };

  // Générer et télécharger le PDF
  const generatePDF = () => {
    setExporting(true);

    try {
      const totalPresence = tauxPresence();
      const competencesAcquises = cahierData.competences.filter(
        (c) => c.acquis,
      ).length;

      const printContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Bilan_${cahierData.apprenant.prenom}_${cahierData.apprenant.nom}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; background: #fff; }
    .container { max-width: 1000px; margin: 0 auto; }
    .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #122E8E; padding-bottom: 20px; }
    .header h1 { color: #122E8E; font-size: 24px; }
    .header p { color: #666; font-size: 12px; margin-top: 5px; }
    .info-box { background: #f5f5f5; padding: 15px; margin-bottom: 25px; border-left: 3px solid #122E8E; }
    .info-box h3 { margin-bottom: 10px; color: #122E8E; }
    .stats { display: flex; gap: 15px; margin-bottom: 25px; }
    .stat-card { flex: 1; background: #f5f5f5; padding: 15px; text-align: center; border-radius: 8px; }
    .stat-card .value { font-size: 28px; font-weight: bold; color: #122E8E; }
    .stat-card .label { font-size: 11px; color: #666; margin-top: 5px; }
    .section { margin-bottom: 25px; border: 1px solid #ddd; border-radius: 8px; overflow: hidden; }
    .section-title { background: #122E8E; color: white; padding: 10px 15px; font-weight: 600; }
    .section-content { padding: 15px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 8px; text-align: left; border-bottom: 1px solid #eee; }
    th { background: #f5f5f5; }
    .badge-success { background: #d4edda; color: #155724; padding: 2px 8px; border-radius: 4px; display: inline-block; }
    .badge-warning { background: #fff3cd; color: #856404; padding: 2px 8px; border-radius: 4px; display: inline-block; }
    .text-center { text-align: center; }
    .footer { margin-top: 30px; text-align: center; font-size: 10px; color: #999; border-top: 1px solid #eee; padding-top: 15px; }
  </style>
</head>
<body>
<div class="container">
  <div class="header">
    <h1>ALGÉRIE POSTE</h1>
    <h2>Cahier de Suivi - Bilan Pédagogique</h2>
    <p>Généré le ${new Date().toLocaleDateString("fr-FR")}</p>
  </div>
  
  <div class="info-box">
    <h3>Informations Apprenant</h3>
    <p><strong>Nom:</strong> ${cahierData.apprenant.prenom} ${cahierData.apprenant.nom}</p>
    <p><strong>Email:</strong> ${cahierData.apprenant.email}</p>
    <p><strong>Matricule:</strong> ${cahierData.apprenant.matricule || "-"}</p>
    <p><strong>Formation:</strong> ${selectedFormation?.titre || "-"}</p>
  </div>
  
  <div class="stats">
    <div class="stat-card"><div class="value">${totalPresence}%</div><div class="label">Présence</div></div>
    <div class="stat-card"><div class="value">${competencesAcquises}/${cahierData.competences.length}</div><div class="label">Compétences</div></div>
    <div class="stat-card"><div class="value">${cahierData.objectifs.length}</div><div class="label">Objectifs</div></div>
  </div>
  
  <div class="section">
    <div class="section-title">Présences par semaine (Dim - Jeu)</div>
    <div class="section-content">
      <table>
        <thead>
          <tr><th>Semaine</th><th>Période</th><th>Dim</th><th>Lun</th><th>Mar</th><th>Mer</th><th>Jeu</th><th>Taux</th></tr>
        </thead>
        <tbody>
          ${cahierData.presences
            .map((semaine) => {
              const presents = semaine.jours.filter((j) => j.present).length;
              const taux = Math.round((presents / 5) * 100);
              return `
              <tr>
                <td>S${semaine.numero}</td>
                <td>${semaine.dateDebut} au ${semaine.dateFin}</td>
                ${semaine.jours.map((j) => `<td class="text-center">${j.present ? "✓" : "✗"}</td>`).join("")}
                <td class="text-center">${taux}%</td>
              </tr>
            `;
            })
            .join("")}
        </tbody>
      </table>
    </div>
  </div>
  
  <div class="section">
    <div class="section-title">Compétences acquises</div>
    <div class="section-content">
      <table>
        <thead><tr><th>Compétence</th><th>Statut</th><th>Niveau</th></tr></thead>
        <tbody>
          ${cahierData.competences
            .map(
              (c) => `
            <tr>
              <td>${c.nom}</td>
              <td>${c.acquis ? '<span class="badge-success">Acquis</span>' : '<span class="badge-warning">À acquérir</span>'}</td>
              <td>${c.niveau > 0 ? c.niveau + "/5" : "-"}</td>
            </tr>
          `,
            )
            .join("")}
        </tbody>
      </table>
    </div>
  </div>
  
  <div class="section">
    <div class="section-title">Objectifs</div>
    <div class="section-content">
      <ul>
        ${cahierData.objectifs.map((obj) => `<li>${obj.texte || "-"}</li>`).join("")}
        ${cahierData.objectifs.length === 0 ? "<li>Aucun objectif</li>" : ""}
      </ul>
    </div>
  </div>
  
  <div class="section">
    <div class="section-title">Observations du formateur</div>
    <div class="section-content">
      <p>${cahierData.observations || "Aucune observation"}</p>
    </div>
  </div>
  
  <div class="footer">
    <p>Document généré par AP Learning</p>
    <p>© ${new Date().getFullYear()} Algérie Poste</p>
  </div>
</div>
</body>
</html>`;

      const blob = new Blob([printContent], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Bilan_${cahierData.apprenant.prenom}_${cahierData.apprenant.nom}_${new Date().toISOString().slice(0, 10)}.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setMessage({ type: "success", text: "PDF exporté avec succès !" });
      setTimeout(() => setMessage(null), 2000);
    } catch (error) {
      console.error("Erreur PDF:", error);
      setMessage({ type: "error", text: "Erreur lors de l'export PDF" });
      setTimeout(() => setMessage(null), 2000);
    } finally {
      setExporting(false);
    }
  };

  useEffect(() => {
    const filtered = formations.filter(
      (f) =>
        f.titre?.toLowerCase().includes(searchFormationTerm.toLowerCase()) ||
        f.domaine?.toLowerCase().includes(searchFormationTerm.toLowerCase()),
    );
    setFilteredFormations(filtered);
  }, [searchFormationTerm, formations]);

  useEffect(() => {
    const filtered = apprenantsList.filter((a) =>
      `${a.prenom} ${a.nom}`
        .toLowerCase()
        .includes(searchApprenantTerm.toLowerCase()),
    );
    setFilteredApprenants(filtered);
  }, [searchApprenantTerm, apprenantsList]);

  useEffect(() => {
    if (currentUser) {
      fetchFormationsByAffectations();
    }
  }, [currentUser]);

  if (loading && !selectedFormation) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2
          className="h-8 w-8 animate-spin"
          style={{ color: accentColor }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                if (selectedApprenant) handleBackToApprenants();
                else if (selectedFormation) handleBackToFormations();
                else navigate("/formateur");
              }}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              <ChevronLeft size={20} />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <BookOpen size={24} style={{ color: accentColor }} />
                Cahier de suivi
              </h1>
              <p className="text-gray-500 text-sm">
                {selectedApprenant
                  ? `${selectedApprenant.prenom} ${selectedApprenant.nom}`
                  : selectedFormation
                    ? `Apprenants - ${selectedFormation.titre}`
                    : "Suivi des apprenants"}
              </p>
            </div>
          </div>
          {selectedApprenant && (
            <div className="flex gap-3">
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-5 py-2.5 rounded-lg text-white font-medium flex items-center gap-2 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50"
                style={{
                  background:
                    "linear-gradient(135deg, #4B5563 0%, #374151 100%)",
                }}
              >
                {saving ? (
                  <Loader2 className="animate-spin h-4 w-4" />
                ) : (
                  <Save size={16} />
                )}
                Enregistrer
              </button>
              <button
                onClick={generatePDF}
                disabled={exporting}
                className="px-5 py-2.5 rounded-lg text-white font-medium flex items-center gap-2 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50"
                style={{
                  background:
                    "linear-gradient(135deg, #6B7280 0%, #4B5563 100%)",
                }}
              >
                {exporting ? (
                  <Loader2 className="animate-spin h-4 w-4" />
                ) : (
                  <Download size={16} />
                )}
                Exporter PDF
              </button>
            </div>
          )}
        </div>
      </div>

      <main className="p-6">
        {message && (
          <div
            className={`mb-4 p-3 rounded-lg flex items-center gap-2 ${
              message.type === "success"
                ? "bg-green-50 text-green-700 border-l-4 border-green-500"
                : "bg-red-50 text-red-700 border-l-4 border-red-500"
            }`}
          >
            {message.type === "success" ? (
              <CheckCircle size={18} />
            ) : (
              <AlertCircle size={18} />
            )}
            {message.text}
          </div>
        )}

        {/* Niveau 1: Formations */}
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
                  className="w-full md:w-96 pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#122E8E]"
                />
              </div>
            </div>

            {filteredFormations.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
                <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Aucune formation affectée</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {filteredFormations.map((formation) => (
                  <div
                    key={formation._id}
                    onClick={() => handleSelectFormation(formation)}
                    className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all cursor-pointer"
                  >
                    <div className="p-5">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                        {formation.domaine}
                      </span>
                      <h3 className="font-bold text-gray-800 text-lg mt-2 mb-1">
                        {formation.titre}
                      </h3>
                      <p className="text-sm text-gray-500 mb-3">
                        {formation.description?.substring(0, 100)}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-gray-400 mb-4">
                        <span>
                          📅{" "}
                          {formation.duree ||
                            `${formation.totalSemaines} semaines`}
                        </span>
                      </div>
                      <button className="mt-2 w-full py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm">
                        Voir les apprenants{" "}
                        <ArrowRight size={14} className="inline" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Niveau 2: Apprenants */}
        {selectedFormation && !selectedApprenant && (
          <>
            <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
              <h2 className="text-lg font-semibold text-gray-800">
                {selectedFormation.titre}
              </h2>
              <p className="text-sm text-gray-500">
                {selectedFormation.description}
              </p>
            </div>

            <div className="mb-4">
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Rechercher un apprenant..."
                  value={searchApprenantTerm}
                  onChange={(e) => setSearchApprenantTerm(e.target.value)}
                  className="w-full md:w-96 pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#122E8E]"
                />
              </div>
            </div>

            {filteredApprenants.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
                <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Aucun apprenant inscrit</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredApprenants.map((apprenant) => (
                  <div
                    key={apprenant.id}
                    onClick={() => handleSelectApprenant(apprenant)}
                    className="bg-white rounded-lg border border-gray-200 p-5 hover:shadow-md transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-medium text-gray-600">
                        {apprenant.prenom?.charAt(0)}
                        {apprenant.nom?.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">
                          {apprenant.prenom} {apprenant.nom}
                        </h3>
                        <p className="text-xs text-gray-400">
                          {apprenant.email}
                        </p>
                      </div>
                    </div>
                    <button className="mt-2 w-full py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm">
                      Ouvrir le cahier
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Niveau 3: Cahier de suivi */}
        {selectedApprenant && (
          <div className="max-w-5xl mx-auto">
            {/* En-tête */}
            <div className="bg-white rounded-lg shadow-sm p-5 mb-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-gray-200 flex items-center justify-center text-xl font-medium text-gray-600">
                  {selectedApprenant.prenom?.charAt(0)}
                  {selectedApprenant.nom?.charAt(0)}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    {selectedApprenant.prenom} {selectedApprenant.nom}
                  </h2>
                  <p className="text-gray-500 text-sm">
                    {selectedApprenant.email}
                  </p>
                  <p className="text-sm text-gray-400">
                    {selectedFormation.titre}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-100">
                <div className="text-center">
                  <div
                    className="text-2xl font-bold"
                    style={{ color: accentColor }}
                  >
                    {tauxPresence()}%
                  </div>
                  <div className="text-xs text-gray-500">Présence</div>
                </div>
                <div className="text-center">
                  <div
                    className="text-2xl font-bold"
                    style={{ color: accentColor }}
                  >
                    {cahierData.competences.filter((c) => c.acquis).length}/
                    {cahierData.competences.length}
                  </div>
                  <div className="text-xs text-gray-500">Compétences</div>
                </div>
                <div className="text-center">
                  <div
                    className="text-2xl font-bold"
                    style={{ color: accentColor }}
                  >
                    {cahierData.objectifs.length}
                  </div>
                  <div className="text-xs text-gray-500">Objectifs</div>
                </div>
              </div>
            </div>

            {/* Onglets */}
            <div className="bg-white rounded-lg shadow-sm mb-6">
              <div className="border-b border-gray-200">
                <div className="flex gap-1 p-2">
                  {[
                    "presences",
                    "competences",
                    "objectifs",
                    "observations",
                  ].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        activeTab === tab
                          ? "bg-gray-200 text-gray-800"
                          : "text-gray-500 hover:bg-gray-100"
                      }`}
                    >
                      {tab === "presences" && "Présences"}
                      {tab === "competences" && "Compétences"}
                      {tab === "objectifs" && "Objectifs"}
                      {tab === "observations" && "Observations"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-6">
                {/* Présences */}
                {activeTab === "presences" && (
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-semibold text-gray-800">
                        Présences par semaine (Dim - Jeu)
                      </h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse">
                        <thead>
                          <tr className="bg-gray-100">
                            <th className="p-2 text-left text-sm font-medium text-gray-600">
                              Semaine
                            </th>
                            <th className="p-2 text-left text-sm font-medium text-gray-600">
                              Période
                            </th>
                            <th className="p-2 text-center text-sm font-medium text-gray-600">
                              Dim
                            </th>
                            <th className="p-2 text-center text-sm font-medium text-gray-600">
                              Lun
                            </th>
                            <th className="p-2 text-center text-sm font-medium text-gray-600">
                              Mar
                            </th>
                            <th className="p-2 text-center text-sm font-medium text-gray-600">
                              Mer
                            </th>
                            <th className="p-2 text-center text-sm font-medium text-gray-600">
                              Jeu
                            </th>
                            <th className="p-2 text-center text-sm font-medium text-gray-600">
                              Taux
                            </th>
                            <th className="p-2 text-center text-sm font-medium text-gray-600">
                              Action
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {cahierData.presences.map((semaine) => {
                            const presents = semaine.jours.filter(
                              (j) => j.present,
                            ).length;
                            const taux = Math.round((presents / 5) * 100);
                            const allPresent = presents === 5;
                            return (
                              <tr
                                key={semaine.id}
                                className="border-b border-gray-100 hover:bg-gray-50"
                              >
                                <td className="p-2 text-sm font-medium text-gray-700">
                                  S{semaine.numero}
                                </td>
                                <td className="p-2 text-xs text-gray-500">
                                  {semaine.dateDebut} au {semaine.dateFin}
                                </td>
                                {semaine.jours.map((jour, idx) => (
                                  <td key={idx} className="p-2 text-center">
                                    <button
                                      onClick={() =>
                                        toggleJourPresence(semaine.id, idx)
                                      }
                                      className={`w-8 h-8 rounded-full text-sm font-medium transition-all ${
                                        jour.present
                                          ? "bg-green-500 text-white"
                                          : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                                      }`}
                                    >
                                      {jour.present ? "✓" : "✗"}
                                    </button>
                                  </td>
                                ))}
                                <td
                                  className="p-2 text-center font-medium"
                                  style={{
                                    color:
                                      taux >= 80
                                        ? "#22c55e"
                                        : taux >= 50
                                          ? "#f97316"
                                          : "#ef4444",
                                  }}
                                >
                                  {taux}%
                                </td>
                                <td className="p-2 text-center">
                                  <button
                                    onClick={() =>
                                      toggleSemaineComplete(semaine.id)
                                    }
                                    className="px-2 py-1 bg-gray-200 text-gray-700 rounded text-xs hover:bg-gray-300 transition-colors flex items-center gap-1 mx-auto"
                                  >
                                    <CalendarCheck size={12} />
                                    {allPresent
                                      ? "Tout désélectionner"
                                      : "Tout sélectionner"}
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Compétences */}
                {activeTab === "competences" && (
                  <div className="space-y-3">
                    {cahierData.competences.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex-1">
                          <p className="font-medium text-gray-800">{c.nom}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-gray-500">
                              Niveau:
                            </span>
                            <div className="flex gap-1">
                              {[1, 2, 3, 4, 5].map((n) => (
                                <button
                                  key={n}
                                  onClick={() =>
                                    updateCompetenceNiveau(c.id, n)
                                  }
                                  className={`w-6 h-6 rounded-full text-xs ${
                                    n <= c.niveau
                                      ? "bg-green-500 text-white"
                                      : "bg-gray-200 text-gray-500"
                                  }`}
                                >
                                  {n}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => toggleCompetence(c.id)}
                          className={`px-3 py-1 rounded-lg text-sm ${
                            c.acquis
                              ? "bg-green-500 text-white"
                              : "bg-gray-200 text-gray-600"
                          }`}
                        >
                          {c.acquis ? "Acquis" : "À acquérir"}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Objectifs */}
                {activeTab === "objectifs" && (
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-semibold text-gray-800">
                        Liste des objectifs
                      </h3>
                      <button
                        onClick={addObjectif}
                        className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm flex items-center gap-1 hover:bg-gray-200"
                      >
                        <Plus size={14} /> Ajouter
                      </button>
                    </div>
                    <div className="space-y-2">
                      {cahierData.objectifs.length === 0 && (
                        <p className="text-center text-gray-400 py-8">
                          Aucun objectif
                        </p>
                      )}
                      {cahierData.objectifs.map((obj) => (
                        <div
                          key={obj.id}
                          className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg"
                        >
                          <input
                            type="text"
                            value={obj.texte}
                            onChange={(e) =>
                              updateObjectif(obj.id, e.target.value)
                            }
                            className="flex-1 px-2 py-1 bg-transparent border-b border-transparent focus:border-gray-300 focus:outline-none text-gray-700"
                            placeholder="Entrez un objectif..."
                          />
                          <button
                            onClick={() => deleteObjectif(obj.id)}
                            className="p-1 text-gray-400 hover:text-red-500"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Observations */}
                {activeTab === "observations" && (
                  <textarea
                    value={cahierData.observations}
                    onChange={(e) =>
                      setCahierData((p) => ({
                        ...p,
                        observations: e.target.value,
                      }))
                    }
                    rows={6}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#122E8E]"
                    placeholder="Observations, commentaires..."
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default FormateurAPCahierSuivi;
