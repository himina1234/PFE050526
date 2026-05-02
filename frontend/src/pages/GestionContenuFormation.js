// pages/GestionContenuFormation.js - Version sans champ Description
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import {
  BookOpen,
  Users,
  Calendar,
  Clock,
  ArrowLeft,
  Plus,
  Trash2,
  Edit,
  X,
  FileText,
  Video,
  Link as LinkIcon,
  Download,
  Target,
  Award,
  Save,
  RefreshCw,
  AlertCircle,
  FolderOpen,
  Play,
  File,
  Upload,
  Activity,
  Code,
  CheckSquare,
  Eye,
  Settings,
  HelpCircle,
  AlertTriangle,
  DollarSign,
  CreditCard,
  UserCheck,
  MessageSquare,
  Star,
  Zap,
  Mail,
  Package,
  Computer,
  Calculator,
  ClipboardCheck,
  Users as UsersIcon,
  CheckCircle,
} from "lucide-react";

const GestionContenuFormation = () => {
  const { formationId } = useParams();
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [formation, setFormation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("activites");
  const [showModal, setShowModal] = useState(false);
  const [showExerciceModal, setShowExerciceModal] = useState(false);
  const [showEditExerciceModal, setShowEditExerciceModal] = useState(false);
  const [showViewExerciceModal, setShowViewExerciceModal] = useState(false);
  const [editingActivite, setEditingActivite] = useState(null);
  const [exerciceEnEdition, setExerciceEnEdition] = useState(null);
  const [exerciceEnVisualisation, setExerciceEnVisualisation] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [apprenantsCount, setApprenantsCount] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [activites, setActivites] = useState([]);
  const [ressources, setRessources] = useState([]);

  const services = [
    { id: "postal", nom: "📮 Services Postaux", icon: Mail },
    { id: "financier", nom: "💰 Services Financiers", icon: DollarSign },
    { id: "informatique", nom: "💻 Informatique", icon: Computer },
    { id: "comptabilite", nom: "📊 Comptabilité", icon: Calculator },
    { id: "inspection", nom: "🔍 Inspection", icon: ClipboardCheck },
    { id: "rh", nom: "👥 Ressources Humaines", icon: UsersIcon },
  ];

  const [activiteForm, setActiviteForm] = useState({
    titre: "",
    description: "",
    service: "postal",
    objectifs: [],
    duree: "",
  });

  // Formulaire exercice - SANS description
  const [exerciceForm, setExerciceForm] = useState({
    titre: "",
    enonce: "",
    type: "pratique",
    validationType: "auto",
    champs: [
      {
        nom: "valeur1",
        label: "Valeur 1",
        type: "number",
        valeurDefaut: 0,
        obligatoire: true,
      },
    ],
    formule: "{valeur1} + {valeur2}",
    resultatAttendu: 0,
    messageSucces: "✅ Bonne réponse !",
    messageErreur: "❌ Réponse incorrecte",
    question: "",
    options: ["Option 1", "Option 2", "Option 3", "Option 4"],
    reponseCorrecte: 0,
    criteres: "",
    bareme: "",
    ordre: 0,
  });

  const [ressourceForm, setRessourceForm] = useState({
    titre: "",
    type: "document",
    fichier: null,
    url: "",
    description: "",
  });

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
  const getAuthToken = () => localStorage.getItem("token");

  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser");
    if (!savedUser) {
      navigate("/login");
      return;
    }
    setCurrentUser(JSON.parse(savedUser));
  }, [navigate]);

  useEffect(() => {
    if (currentUser && formationId) {
      loadFormation();
      loadContenu();
      loadApprenantsCount();
    }
  }, [currentUser, formationId]);

  const loadApprenantsCount = async () => {
    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_URL}/affectations`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.success) {
        const apprenantsAffectations = response.data.data.filter(
          (a) => a.userType === "apprenants" && a.formationId === formationId,
        );
        setApprenantsCount(apprenantsAffectations.length);
      }
    } catch (error) {
      console.error("Erreur:", error);
    }
  };

  const loadFormation = async () => {
    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_URL}/formations/${formationId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.success) setFormation(response.data.data);
    } catch (error) {
      setError("Impossible de charger la formation");
    }
  };

  const loadContenu = async () => {
    setLoading(true);
    try {
      const token = getAuthToken();
      try {
        const activitesResponse = await axios.get(
          `${API_URL}/formations/${formationId}/activites`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        if (activitesResponse.data?.success)
          setActivites(activitesResponse.data.data);
      } catch (err) {
        setActivites([]);
      }
      try {
        const ressourcesResponse = await axios.get(
          `${API_URL}/formations/${formationId}/ressources`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        if (ressourcesResponse.data?.success)
          setRessources(ressourcesResponse.data.data);
      } catch (err) {
        setRessources([]);
      }
    } catch (error) {
      console.error("Erreur:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddActivite = async () => {
    if (!activiteForm.titre) {
      setError("Veuillez remplir le titre");
      return;
    }
    try {
      const token = getAuthToken();
      const response = await axios.post(
        `${API_URL}/formations/${formationId}/activites`,
        activiteForm,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (response.data.success) {
        setSuccess("Activité ajoutée");
        await loadContenu();
        setShowModal(false);
        setActiviteForm({
          titre: "",
          description: "",
          service: "postal",
          objectifs: [],
          duree: "",
        });
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (error) {
      setError("Erreur lors de l'ajout");
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleDeleteActivite = async (activiteId) => {
    if (window.confirm("Supprimer cette activité ?")) {
      try {
        const token = getAuthToken();
        await axios.delete(
          `${API_URL}/formations/${formationId}/activites/${activiteId}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        setSuccess("Activité supprimée");
        await loadContenu();
        setTimeout(() => setSuccess(null), 3000);
      } catch (error) {
        setError("Erreur lors de la suppression");
        setTimeout(() => setError(null), 3000);
      }
    }
  };

  // ============ FONCTIONS POUR EXERCICES ============

  const addChamp = () => {
    setExerciceForm({
      ...exerciceForm,
      champs: [
        ...exerciceForm.champs,
        {
          nom: `champ${exerciceForm.champs.length + 1}`,
          label: `Champ ${exerciceForm.champs.length + 1}`,
          type: "number",
          valeurDefaut: 0,
          obligatoire: true,
        },
      ],
    });
  };

  const removeChamp = (index) => {
    const nouveauxChamps = [...exerciceForm.champs];
    nouveauxChamps.splice(index, 1);
    setExerciceForm({ ...exerciceForm, champs: nouveauxChamps });
  };

  const updateChamp = (index, field, value) => {
    const nouveauxChamps = [...exerciceForm.champs];
    nouveauxChamps[index][field] = value;
    setExerciceForm({ ...exerciceForm, champs: nouveauxChamps });
  };

  const addOption = () => {
    setExerciceForm({
      ...exerciceForm,
      options: [
        ...exerciceForm.options,
        `Option ${exerciceForm.options.length + 1}`,
      ],
    });
  };

  const removeOption = (index) => {
    const nouvellesOptions = [...exerciceForm.options];
    nouvellesOptions.splice(index, 1);
    setExerciceForm({ ...exerciceForm, options: nouvellesOptions });
  };

  const updateOption = (index, value) => {
    const nouvellesOptions = [...exerciceForm.options];
    nouvellesOptions[index] = value;
    setExerciceForm({ ...exerciceForm, options: nouvellesOptions });
  };

  // Ajouter un exercice
  const handleAddExercice = async () => {
    if (!exerciceForm.titre || !exerciceForm.enonce) {
      setError("Veuillez remplir le titre et l'énoncé");
      return;
    }

    try {
      const token = getAuthToken();
      let exerciceData = {
        titre: exerciceForm.titre,
        enonce: exerciceForm.enonce,
        type: exerciceForm.type,
        validationType: exerciceForm.validationType,
        ordre: (editingActivite?.exercices?.length || 0) + 1,
      };

      if (exerciceForm.validationType === "auto") {
        exerciceData.donnees = {
          champs: exerciceForm.champs,
          formule: exerciceForm.formule,
        };
        exerciceData.solution = {
          expectedResult: exerciceForm.resultatAttendu,
          messageSucces: exerciceForm.messageSucces,
          messageErreur: exerciceForm.messageErreur,
        };
      } else if (exerciceForm.validationType === "qcm") {
        exerciceData.donnees = {
          question: exerciceForm.question,
          options: exerciceForm.options,
        };
        exerciceData.solution = {
          reponseCorrecte: exerciceForm.reponseCorrecte,
        };
      } else {
        exerciceData.donnees = {};
        exerciceData.solution = {
          criteres: exerciceForm.criteres,
          bareme: exerciceForm.bareme,
        };
      }

      const response = await axios.post(
        `${API_URL}/formations/${formationId}/activites/${editingActivite._id}/exercices`,
        exerciceData,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.data.success) {
        setSuccess("Exercice ajouté");
        await loadContenu();
        setShowExerciceModal(false);
        resetExerciceForm();
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (error) {
      setError("Erreur lors de l'ajout");
      setTimeout(() => setError(null), 3000);
    }
  };

  // Modifier
  const handleEditExercice = (activite, exercice) => {
    setEditingActivite(activite);
    setExerciceEnEdition(exercice);

    setExerciceForm({
      titre: exercice.titre || "",
      enonce: exercice.enonce || "",
      type: exercice.type || "pratique",
      validationType: exercice.validationType || "auto",
      champs: exercice.donnees?.champs || [
        {
          nom: "valeur1",
          label: "Valeur 1",
          type: "number",
          valeurDefaut: 0,
          obligatoire: true,
        },
      ],
      formule: exercice.donnees?.formule || "{valeur1} + {valeur2}",
      resultatAttendu: exercice.solution?.expectedResult || 0,
      messageSucces: exercice.solution?.messageSucces || "✅ Bonne réponse !",
      messageErreur:
        exercice.solution?.messageErreur || "❌ Réponse incorrecte",
      question: exercice.donnees?.question || "",
      options: exercice.donnees?.options || [
        "Option 1",
        "Option 2",
        "Option 3",
        "Option 4",
      ],
      reponseCorrecte: exercice.solution?.reponseCorrecte || 0,
      criteres: exercice.solution?.criteres || "",
      bareme: exercice.solution?.bareme || "",
      ordre: exercice.ordre || 0,
    });

    setShowEditExerciceModal(true);
  };

  // Mettre à jour
  const handleUpdateExercice = async () => {
    if (!exerciceForm.titre || !exerciceForm.enonce) {
      setError("Veuillez remplir le titre et l'énoncé");
      return;
    }

    try {
      const token = getAuthToken();
      let exerciceData = {
        titre: exerciceForm.titre,
        enonce: exerciceForm.enonce,
        type: exerciceForm.type,
        validationType: exerciceForm.validationType,
        ordre: exerciceForm.ordre,
      };

      if (exerciceForm.validationType === "auto") {
        exerciceData.donnees = {
          champs: exerciceForm.champs,
          formule: exerciceForm.formule,
        };
        exerciceData.solution = {
          expectedResult: exerciceForm.resultatAttendu,
          messageSucces: exerciceForm.messageSucces,
          messageErreur: exerciceForm.messageErreur,
        };
      } else if (exerciceForm.validationType === "qcm") {
        exerciceData.donnees = {
          question: exerciceForm.question,
          options: exerciceForm.options,
        };
        exerciceData.solution = {
          reponseCorrecte: exerciceForm.reponseCorrecte,
        };
      } else {
        exerciceData.donnees = {};
        exerciceData.solution = {
          criteres: exerciceForm.criteres,
          bareme: exerciceForm.bareme,
        };
      }

      const response = await axios.put(
        `${API_URL}/formations/${formationId}/activites/${editingActivite._id}/exercices/${exerciceEnEdition._id}`,
        exerciceData,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.data.success) {
        setSuccess("Exercice modifié");
        await loadContenu();
        setShowEditExerciceModal(false);
        setExerciceEnEdition(null);
        resetExerciceForm();
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (error) {
      setError("Erreur lors de la modification");
      setTimeout(() => setError(null), 3000);
    }
  };

  // Visualiser
  const handleViewExercice = (activite, exercice) => {
    setExerciceEnVisualisation(exercice);
    setEditingActivite(activite);
    setShowViewExerciceModal(true);
  };

  const handleDeleteExercice = async (activiteId, exerciceId) => {
    if (window.confirm("Supprimer cet exercice ?")) {
      try {
        const token = getAuthToken();
        await axios.delete(
          `${API_URL}/formations/${formationId}/activites/${activiteId}/exercices/${exerciceId}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        setSuccess("Exercice supprimé");
        await loadContenu();
        setTimeout(() => setSuccess(null), 3000);
      } catch (error) {
        setError("Erreur lors de la suppression");
        setTimeout(() => setError(null), 3000);
      }
    }
  };

  const resetExerciceForm = () => {
    setExerciceForm({
      titre: "",
      enonce: "",
      type: "pratique",
      validationType: "auto",
      champs: [
        {
          nom: "valeur1",
          label: "Valeur 1",
          type: "number",
          valeurDefaut: 0,
          obligatoire: true,
        },
      ],
      formule: "{valeur1} + {valeur2}",
      resultatAttendu: 0,
      messageSucces: "✅ Bonne réponse !",
      messageErreur: "❌ Réponse incorrecte",
      question: "",
      options: ["Option 1", "Option 2", "Option 3", "Option 4"],
      reponseCorrecte: 0,
      criteres: "",
      bareme: "",
      ordre: 0,
    });
  };

  const handleAddRessource = async () => {
    if (!ressourceForm.titre) {
      setError("Veuillez remplir le titre");
      return;
    }
    try {
      const token = getAuthToken();
      const ressourceData = {
        titre: ressourceForm.titre,
        type: ressourceForm.type,
        url:
          ressourceForm.type === "lien"
            ? ressourceForm.url
            : "https://example.com",
        description: ressourceForm.description,
      };
      const response = await axios.post(
        `${API_URL}/formations/${formationId}/ressources`,
        ressourceData,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (response.data.success) {
        setSuccess("Ressource ajoutée");
        await loadContenu();
        setShowModal(false);
        setRessourceForm({
          titre: "",
          type: "document",
          fichier: null,
          url: "",
          description: "",
        });
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (error) {
      setError("Erreur lors de l'ajout");
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleDeleteRessource = async (ressourceId) => {
    if (window.confirm("Supprimer cette ressource ?")) {
      try {
        const token = getAuthToken();
        await axios.delete(
          `${API_URL}/formations/${formationId}/ressources/${ressourceId}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        setSuccess("Ressource supprimée");
        await loadContenu();
        setTimeout(() => setSuccess(null), 3000);
      } catch (error) {
        setError("Erreur lors de la suppression");
        setTimeout(() => setError(null), 3000);
      }
    }
  };

  const getServiceIcon = (serviceId) => {
    const service = services.find((s) => s.id === serviceId);
    return service?.icon || Target;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#0055a2]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[1400px] mx-auto p-6">
        <button
          onClick={() => navigate("/mes-formations")}
          className="flex items-center gap-2 text-gray-600 hover:text-[#0055a2] mb-6"
        >
          <ArrowLeft size={20} /> Retour
        </button>

        {formation && (
          <div className="bg-white rounded-2xl shadow-sm border p-6 mb-6">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
              {formation.titre}
            </h1>
            <p className="text-gray-500 mb-4">{formation.description}</p>
            <div className="flex gap-4 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <Calendar size={14} /> Début:{" "}
                {formation.dateDebut
                  ? new Date(formation.dateDebut).toLocaleDateString("fr-FR")
                  : "Non définie"}
              </span>
              <span className="flex items-center gap-1">
                <Clock size={14} /> Durée: {formation.duree}
              </span>
              <span className="flex items-center gap-1">
                <Users size={14} /> {apprenantsCount} apprenant(s)
              </span>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm">
            <CheckCircle size={16} className="inline mr-2" />
            {success}
          </div>
        )}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
            <AlertCircle size={16} className="inline mr-2" />
            {error}
          </div>
        )}

        <div className="flex gap-2 mb-6 border-b">
          <button
            onClick={() => setActiveTab("activites")}
            className={`px-6 py-3 text-sm font-medium flex items-center gap-2 ${activeTab === "activites" ? "border-b-2 text-[#0055a2] border-[#0055a2]" : "text-gray-500"}`}
          >
            <Activity size={16} /> Activités ({activites.length})
          </button>
          <button
            onClick={() => setActiveTab("ressources")}
            className={`px-6 py-3 text-sm font-medium flex items-center gap-2 ${activeTab === "ressources" ? "border-b-2 text-[#0055a2] border-[#0055a2]" : "text-gray-500"}`}
          >
            <FolderOpen size={16} /> Ressources ({ressources.length})
          </button>
        </div>

        {activeTab === "activites" && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Activity size={20} className="text-[#0055a2]" /> Activités
              </h2>
              <button
                onClick={() => {
                  setActiviteForm({
                    titre: "",
                    description: "",
                    service: "postal",
                    objectifs: [],
                    duree: "",
                  });
                  setShowModal(true);
                }}
                className="px-4 py-2 bg-[#0055a2] text-white rounded-lg text-sm flex items-center gap-2"
              >
                <Plus size={16} /> Nouvelle activité
              </button>
            </div>

            {activites.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl">
                <Activity size={48} className="mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">Aucune activité</p>
              </div>
            ) : (
              <div className="space-y-6">
                {activites.map((activite, idx) => {
                  const ServiceIcon = getServiceIcon(activite.service);
                  return (
                    <div
                      key={activite._id}
                      className="bg-white rounded-xl border overflow-hidden"
                    >
                      <div className="p-5 border-b bg-gradient-to-r from-gray-50 to-white">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-3 flex-1">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                              <ServiceIcon size={20} />
                            </div>
                            <div className="flex-1">
                              <h3 className="text-lg font-semibold text-gray-800">
                                {activite.titre}
                              </h3>
                              <p className="text-gray-500 text-sm">
                                {activite.description}
                              </p>
                              <span className="inline-block text-xs text-gray-400 mt-1">
                                {
                                  services.find(
                                    (s) => s.id === activite.service,
                                  )?.nom
                                }
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() => handleDeleteActivite(activite._id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <div className="p-5">
                        <div className="flex justify-between items-center mb-4">
                          <h4 className="font-medium text-gray-700 flex items-center gap-2">
                            <CheckSquare size={16} className="text-green-600" />{" "}
                            Exercices ({activite.exercices?.length || 0})
                          </h4>
                          <button
                            onClick={() => {
                              setEditingActivite(activite);
                              resetExerciceForm();
                              setShowExerciceModal(true);
                            }}
                            className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs flex items-center gap-1"
                          >
                            <Plus size={12} /> Ajouter
                          </button>
                        </div>

                        {!activite.exercices ||
                        activite.exercices.length === 0 ? (
                          <div className="text-center py-8 bg-gray-50 rounded-lg">
                            <Code
                              size={32}
                              className="mx-auto text-gray-300 mb-2"
                            />
                            <p className="text-sm text-gray-400">
                              Aucun exercice
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {activite.exercices.map((exercice, exIdx) => (
                              <div
                                key={exercice._id}
                                className="border rounded-lg p-4 hover:bg-gray-50"
                              >
                                <div className="flex justify-between items-start">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                      <span className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center text-xs font-bold text-gray-600">
                                        {exIdx + 1}
                                      </span>
                                      <h5 className="font-medium text-gray-800">
                                        {exercice.titre}
                                      </h5>
                                      <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">
                                        {exercice.validationType === "auto"
                                          ? "Auto"
                                          : exercice.validationType === "qcm"
                                            ? "QCM"
                                            : "Manuel"}
                                      </span>
                                    </div>
                                    <p className="text-sm text-gray-600 mb-2 ml-8 line-clamp-2">
                                      {exercice.enonce?.substring(0, 100)}...
                                    </p>
                                    <div className="flex gap-2 ml-8">
                                      <button
                                        onClick={() =>
                                          handleViewExercice(activite, exercice)
                                        }
                                        className="px-3 py-1.5 bg-gray-600 text-white rounded-lg text-xs flex items-center gap-1"
                                      >
                                        <Eye size={12} /> Voir
                                      </button>
                                      <button
                                        onClick={() =>
                                          handleEditExercice(activite, exercice)
                                        }
                                        className="px-3 py-1.5 bg-yellow-600 text-white rounded-lg text-xs flex items-center gap-1"
                                      >
                                        <Edit size={12} /> Modifier
                                      </button>
                                      <button
                                        onClick={() =>
                                          handleDeleteExercice(
                                            activite._id,
                                            exercice._id,
                                          )
                                        }
                                        className="px-3 py-1.5 border border-red-300 text-red-600 rounded-lg text-xs flex items-center gap-1"
                                      >
                                        <Trash2 size={12} /> Supprimer
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === "ressources" && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <FolderOpen size={20} className="text-[#0055a2]" /> Ressources
              </h2>
              <button
                onClick={() => {
                  setRessourceForm({
                    titre: "",
                    type: "document",
                    fichier: null,
                    url: "",
                    description: "",
                  });
                  setShowModal(true);
                }}
                className="px-4 py-2 bg-[#0055a2] text-white rounded-lg text-sm flex items-center gap-2"
              >
                <Plus size={16} /> Ajouter
              </button>
            </div>
            {ressources.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl">
                <FolderOpen size={48} className="mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">Aucune ressource</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ressources.map((r) => (
                  <div key={r._id} className="bg-white rounded-xl border p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <FileText size={16} />
                        <h3 className="font-semibold">{r.titre}</h3>
                      </div>
                      <button
                        onClick={() => handleDeleteRessource(r._id)}
                        className="text-red-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noopener"
                      className="text-sm text-[#0055a2] mt-2 inline-block"
                    >
                      📎 Accéder
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal Ajout Activité */}
      {showModal && activeTab === "activites" && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl">
            <div className="p-5 border-b flex justify-between">
              <h3 className="text-lg font-semibold">Nouvelle activité</h3>
              <button onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <input
                type="text"
                placeholder="Titre *"
                value={activiteForm.titre}
                onChange={(e) =>
                  setActiviteForm({ ...activiteForm, titre: e.target.value })
                }
                className="w-full px-4 py-2 border rounded-xl"
              />
              <textarea
                placeholder="Description"
                value={activiteForm.description}
                onChange={(e) =>
                  setActiviteForm({
                    ...activiteForm,
                    description: e.target.value,
                  })
                }
                rows="3"
                className="w-full px-4 py-2 border rounded-xl"
              />
              <select
                value={activiteForm.service}
                onChange={(e) =>
                  setActiviteForm({ ...activiteForm, service: e.target.value })
                }
                className="w-full px-4 py-2 border rounded-xl"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nom}
                  </option>
                ))}
              </select>
              <textarea
                placeholder="Objectifs (un par ligne)"
                value={activiteForm.objectifs.join("\n")}
                onChange={(e) =>
                  setActiviteForm({
                    ...activiteForm,
                    objectifs: e.target.value
                      .split("\n")
                      .filter((o) => o.trim()),
                  })
                }
                rows="3"
                className="w-full px-4 py-2 border rounded-xl"
              />
              <input
                type="text"
                placeholder="Durée estimée"
                value={activiteForm.duree}
                onChange={(e) =>
                  setActiviteForm({ ...activiteForm, duree: e.target.value })
                }
                className="w-full px-4 py-2 border rounded-xl"
              />
            </div>
            <div className="p-5 border-t bg-gray-50 rounded-b-2xl flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 bg-white border rounded-xl"
              >
                Annuler
              </button>
              <button
                onClick={handleAddActivite}
                className="flex-1 py-2.5 bg-[#0055a2] text-white rounded-xl"
              >
                Créer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ajout Ressource */}
      {showModal && activeTab === "ressources" && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl">
            <div className="p-5 border-b flex justify-between">
              <h3 className="text-lg font-semibold">Ajouter une ressource</h3>
              <button onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <input
                type="text"
                placeholder="Titre"
                value={ressourceForm.titre}
                onChange={(e) =>
                  setRessourceForm({ ...ressourceForm, titre: e.target.value })
                }
                className="w-full px-4 py-2 border rounded-xl"
              />
              <select
                value={ressourceForm.type}
                onChange={(e) =>
                  setRessourceForm({ ...ressourceForm, type: e.target.value })
                }
                className="w-full px-4 py-2 border rounded-xl"
              >
                <option value="document">📄 Document</option>
                <option value="video">🎥 Vidéo</option>
                <option value="lien">🔗 Lien</option>
              </select>
              {ressourceForm.type === "lien" ? (
                <input
                  type="text"
                  placeholder="URL"
                  value={ressourceForm.url}
                  onChange={(e) =>
                    setRessourceForm({ ...ressourceForm, url: e.target.value })
                  }
                  className="w-full px-4 py-2 border rounded-xl"
                />
              ) : (
                <div className="p-4 border-2 border-dashed rounded-xl text-center text-gray-400">
                  📁 Fichier
                </div>
              )}
              <textarea
                placeholder="Description"
                value={ressourceForm.description}
                onChange={(e) =>
                  setRessourceForm({
                    ...ressourceForm,
                    description: e.target.value,
                  })
                }
                rows="2"
                className="w-full px-4 py-2 border rounded-xl"
              />
            </div>
            <div className="p-5 border-t bg-gray-50 rounded-b-2xl flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 bg-white border rounded-xl"
              >
                Annuler
              </button>
              <button
                onClick={handleAddRessource}
                className="flex-1 py-2.5 bg-[#0055a2] text-white rounded-xl"
              >
                Ajouter
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal AJOUT Exercice - SANS champ Description */}
      {showExerciceModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-xl max-h-[90vh] flex flex-col">
            <div className="p-5 border-b flex justify-between items-center sticky top-0 bg-white z-10">
              <h3 className="text-lg font-semibold">
                Créer un exercice - {editingActivite?.titre}
              </h3>
              <button onClick={() => setShowExerciceModal(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Titre *
                  </label>
                  <input
                    type="text"
                    value={exerciceForm.titre}
                    onChange={(e) =>
                      setExerciceForm({
                        ...exerciceForm,
                        titre: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Type de correction
                  </label>
                  <select
                    value={exerciceForm.validationType}
                    onChange={(e) =>
                      setExerciceForm({
                        ...exerciceForm,
                        validationType: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border rounded-xl"
                  >
                    <option value="auto"> Automatique (calcul)</option>
                    <option value="qcm"> QCM (Choix multiples)</option>
                    <option value="manuel">
                      Manuel (correction formateur)
                    </option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Énoncé *
                </label>
                <textarea
                  value={exerciceForm.enonce}
                  onChange={(e) =>
                    setExerciceForm({ ...exerciceForm, enonce: e.target.value })
                  }
                  rows="4"
                  className="w-full px-4 py-2 border rounded-xl"
                  placeholder="Décrivez l'exercice, les données, ce que l'apprenant doit faire..."
                />
              </div>

              {exerciceForm.validationType === "auto" && (
                <>
                  <div className="bg-blue-50 rounded-xl p-4">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-semibold text-blue-800">
                        📊 Variables
                      </h4>
                      <button
                        onClick={addChamp}
                        className="px-2 py-1 bg-blue-600 text-white rounded text-xs"
                      >
                        + Ajouter
                      </button>
                    </div>
                    {exerciceForm.champs.map((champ, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-4 gap-2 mb-2 bg-white p-2 rounded"
                      >
                        <input
                          type="text"
                          placeholder="Nom"
                          value={champ.nom}
                          onChange={(e) =>
                            updateChamp(idx, "nom", e.target.value)
                          }
                          className="px-2 py-1 border rounded text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Label"
                          value={champ.label}
                          onChange={(e) =>
                            updateChamp(idx, "label", e.target.value)
                          }
                          className="px-2 py-1 border rounded text-sm"
                        />
                        <select
                          value={champ.type}
                          onChange={(e) =>
                            updateChamp(idx, "type", e.target.value)
                          }
                          className="px-2 py-1 border rounded text-sm"
                        >
                          <option value="number">Nombre</option>
                          <option value="text">Texte</option>
                        </select>
                        <button
                          onClick={() => removeChamp(idx)}
                          className="text-red-500"
                        >
                          ❌
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="bg-green-50 rounded-xl p-4">
                    <h4 className="font-semibold text-green-800 mb-2">
                      🧮 Formule
                    </h4>
                    <input
                      type="text"
                      value={exerciceForm.formule}
                      onChange={(e) =>
                        setExerciceForm({
                          ...exerciceForm,
                          formule: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 border rounded-lg font-mono text-sm mb-3"
                      placeholder="Ex: {prix} * {tva} / 100"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs">
                          Résultat attendu
                        </label>
                        <input
                          type="number"
                          value={exerciceForm.resultatAttendu}
                          onChange={(e) =>
                            setExerciceForm({
                              ...exerciceForm,
                              resultatAttendu: parseFloat(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 border rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs">Message succès</label>
                        <input
                          type="text"
                          value={exerciceForm.messageSucces}
                          onChange={(e) =>
                            setExerciceForm({
                              ...exerciceForm,
                              messageSucces: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 border rounded-lg text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {exerciceForm.validationType === "qcm" && (
                <div className="bg-purple-50 rounded-xl p-4">
                  <h4 className="font-semibold text-purple-800 mb-2">📋 QCM</h4>
                  <textarea
                    value={exerciceForm.question}
                    onChange={(e) =>
                      setExerciceForm({
                        ...exerciceForm,
                        question: e.target.value,
                      })
                    }
                    rows="2"
                    className="w-full px-4 py-2 border rounded-lg mb-3"
                    placeholder="Question..."
                  />
                  {exerciceForm.options.map((opt, idx) => (
                    <div key={idx} className="flex gap-2 items-center mb-2">
                      <input
                        type="radio"
                        checked={exerciceForm.reponseCorrecte === idx}
                        onChange={() =>
                          setExerciceForm({
                            ...exerciceForm,
                            reponseCorrecte: idx,
                          })
                        }
                      />
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => updateOption(idx, e.target.value)}
                        className="flex-1 px-3 py-1 border rounded-lg text-sm"
                      />
                      <button
                        onClick={() => removeOption(idx)}
                        className="text-red-500"
                      >
                        ❌
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={addOption}
                    className="text-purple-600 text-sm mt-2"
                  >
                    + Ajouter option
                  </button>
                </div>
              )}

              {exerciceForm.validationType === "manuel" && (
                <div className="bg-yellow-50 rounded-xl p-4">
                  <h4 className="font-semibold text-yellow-800 mb-2">
                    ✍️ Correction manuelle
                  </h4>
                  <textarea
                    value={exerciceForm.criteres}
                    onChange={(e) =>
                      setExerciceForm({
                        ...exerciceForm,
                        criteres: e.target.value,
                      })
                    }
                    rows="3"
                    className="w-full px-4 py-2 border rounded-lg mb-3"
                    placeholder="Critères d'évaluation..."
                  />
                  <textarea
                    value={exerciceForm.bareme}
                    onChange={(e) =>
                      setExerciceForm({
                        ...exerciceForm,
                        bareme: e.target.value,
                      })
                    }
                    rows="2"
                    className="w-full px-4 py-2 border rounded-lg"
                    placeholder="Barème..."
                  />
                </div>
              )}
            </div>

            <div className="p-5 border-t bg-gray-50 rounded-b-2xl flex gap-3">
              <button
                onClick={() => setShowExerciceModal(false)}
                className="flex-1 py-2.5 bg-white border rounded-xl"
              >
                Annuler
              </button>
              <button
                onClick={handleAddExercice}
                className="flex-1 py-2.5 bg-green-600 text-white rounded-xl flex items-center justify-center gap-2"
              >
                <Plus size={16} /> Créer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal MODIFICATION Exercice - SANS champ Description */}
      {showEditExerciceModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-xl max-h-[90vh] flex flex-col">
            <div className="p-5 border-b flex justify-between items-center sticky top-0 bg-white z-10">
              <h3 className="text-lg font-semibold">
                Modifier - {exerciceEnEdition?.titre}
              </h3>
              <button onClick={() => setShowEditExerciceModal(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Titre *
                  </label>
                  <input
                    type="text"
                    value={exerciceForm.titre}
                    onChange={(e) =>
                      setExerciceForm({
                        ...exerciceForm,
                        titre: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Type de correction
                  </label>
                  <select
                    value={exerciceForm.validationType}
                    onChange={(e) =>
                      setExerciceForm({
                        ...exerciceForm,
                        validationType: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border rounded-xl"
                  >
                    <option value="auto">🤖 Automatique (calcul)</option>
                    <option value="qcm">📋 QCM (Choix multiples)</option>
                    <option value="manuel">
                      ✍️ Manuel (correction formateur)
                    </option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Énoncé *
                </label>
                <textarea
                  value={exerciceForm.enonce}
                  onChange={(e) =>
                    setExerciceForm({ ...exerciceForm, enonce: e.target.value })
                  }
                  rows="4"
                  className="w-full px-4 py-2 border rounded-xl"
                />
              </div>

              {exerciceForm.validationType === "auto" && (
                <>
                  <div className="bg-blue-50 rounded-xl p-4">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-semibold text-blue-800">
                        📊 Variables
                      </h4>
                      <button
                        onClick={addChamp}
                        className="px-2 py-1 bg-blue-600 text-white rounded text-xs"
                      >
                        + Ajouter
                      </button>
                    </div>
                    {exerciceForm.champs.map((champ, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-4 gap-2 mb-2 bg-white p-2 rounded"
                      >
                        <input
                          type="text"
                          placeholder="Nom"
                          value={champ.nom}
                          onChange={(e) =>
                            updateChamp(idx, "nom", e.target.value)
                          }
                          className="px-2 py-1 border rounded text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Label"
                          value={champ.label}
                          onChange={(e) =>
                            updateChamp(idx, "label", e.target.value)
                          }
                          className="px-2 py-1 border rounded text-sm"
                        />
                        <select
                          value={champ.type}
                          onChange={(e) =>
                            updateChamp(idx, "type", e.target.value)
                          }
                          className="px-2 py-1 border rounded text-sm"
                        >
                          <option value="number">Nombre</option>
                          <option value="text">Texte</option>
                        </select>
                        <button
                          onClick={() => removeChamp(idx)}
                          className="text-red-500"
                        >
                          ❌
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="bg-green-50 rounded-xl p-4">
                    <h4 className="font-semibold text-green-800 mb-2">
                      🧮 Formule
                    </h4>
                    <input
                      type="text"
                      value={exerciceForm.formule}
                      onChange={(e) =>
                        setExerciceForm({
                          ...exerciceForm,
                          formule: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 border rounded-lg font-mono text-sm mb-3"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs">
                          Résultat attendu
                        </label>
                        <input
                          type="number"
                          value={exerciceForm.resultatAttendu}
                          onChange={(e) =>
                            setExerciceForm({
                              ...exerciceForm,
                              resultatAttendu: parseFloat(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 border rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs">Message succès</label>
                        <input
                          type="text"
                          value={exerciceForm.messageSucces}
                          onChange={(e) =>
                            setExerciceForm({
                              ...exerciceForm,
                              messageSucces: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 border rounded-lg text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {exerciceForm.validationType === "qcm" && (
                <div className="bg-purple-50 rounded-xl p-4">
                  <h4 className="font-semibold text-purple-800 mb-2">📋 QCM</h4>
                  <textarea
                    value={exerciceForm.question}
                    onChange={(e) =>
                      setExerciceForm({
                        ...exerciceForm,
                        question: e.target.value,
                      })
                    }
                    rows="2"
                    className="w-full px-4 py-2 border rounded-lg mb-3"
                    placeholder="Question..."
                  />
                  {exerciceForm.options.map((opt, idx) => (
                    <div key={idx} className="flex gap-2 items-center mb-2">
                      <input
                        type="radio"
                        checked={exerciceForm.reponseCorrecte === idx}
                        onChange={() =>
                          setExerciceForm({
                            ...exerciceForm,
                            reponseCorrecte: idx,
                          })
                        }
                      />
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => updateOption(idx, e.target.value)}
                        className="flex-1 px-3 py-1 border rounded-lg text-sm"
                      />
                      <button
                        onClick={() => removeOption(idx)}
                        className="text-red-500"
                      >
                        ❌
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={addOption}
                    className="text-purple-600 text-sm mt-2"
                  >
                    + Ajouter option
                  </button>
                </div>
              )}

              {exerciceForm.validationType === "manuel" && (
                <div className="bg-yellow-50 rounded-xl p-4">
                  <h4 className="font-semibold text-yellow-800 mb-2">
                    ✍️ Correction manuelle
                  </h4>
                  <textarea
                    value={exerciceForm.criteres}
                    onChange={(e) =>
                      setExerciceForm({
                        ...exerciceForm,
                        criteres: e.target.value,
                      })
                    }
                    rows="3"
                    className="w-full px-4 py-2 border rounded-lg mb-3"
                    placeholder="Critères d'évaluation..."
                  />
                  <textarea
                    value={exerciceForm.bareme}
                    onChange={(e) =>
                      setExerciceForm({
                        ...exerciceForm,
                        bareme: e.target.value,
                      })
                    }
                    rows="2"
                    className="w-full px-4 py-2 border rounded-lg"
                    placeholder="Barème..."
                  />
                </div>
              )}
            </div>

            <div className="p-5 border-t bg-gray-50 rounded-b-2xl flex gap-3">
              <button
                onClick={() => setShowEditExerciceModal(false)}
                className="flex-1 py-2.5 bg-white border rounded-xl"
              >
                Annuler
              </button>
              <button
                onClick={handleUpdateExercice}
                className="flex-1 py-2.5 bg-yellow-600 text-white rounded-xl flex items-center justify-center gap-2"
              >
                <Save size={16} /> Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal VISUALISATION Exercice */}
      {showViewExerciceModal && exerciceEnVisualisation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-xl max-h-[80vh] flex flex-col">
            <div className="p-5 border-b flex justify-between">
              <h3 className="text-lg font-semibold">
                Aperçu - {exerciceEnVisualisation.titre}
              </h3>
              <button onClick={() => setShowViewExerciceModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="font-semibold text-gray-700 mb-2">📝 Énoncé</h4>
                <p className="text-gray-700 whitespace-pre-wrap">
                  {exerciceEnVisualisation.enonce}
                </p>
              </div>
              {exerciceEnVisualisation.donnees &&
                Object.keys(exerciceEnVisualisation.donnees).length > 0 && (
                  <div className="bg-blue-50 rounded-xl p-4">
                    <h4 className="font-semibold text-blue-800 mb-2">
                      📊 Données
                    </h4>
                    <pre className="text-xs text-blue-700">
                      {JSON.stringify(exerciceEnVisualisation.donnees, null, 2)}
                    </pre>
                  </div>
                )}
              {exerciceEnVisualisation.solution &&
                Object.keys(exerciceEnVisualisation.solution).length > 0 && (
                  <div className="bg-green-50 rounded-xl p-4">
                    <h4 className="font-semibold text-green-800 mb-2">
                      ✅ Solution
                    </h4>
                    <pre className="text-xs text-green-700">
                      {JSON.stringify(
                        exerciceEnVisualisation.solution,
                        null,
                        2,
                      )}
                    </pre>
                  </div>
                )}
            </div>
            <div className="p-5 border-t bg-gray-50 rounded-b-2xl">
              <button
                onClick={() => setShowViewExerciceModal(false)}
                className="w-full py-2.5 bg-gray-600 text-white rounded-xl"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionContenuFormation;
