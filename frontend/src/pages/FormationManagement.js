// FormationManagement.js - Version avec services dynamiques et comptage réel des apprenants
import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit,
  Trash2,
  X,
  CheckCircle,
  AlertCircle,
  Clock,
  Calendar,
  Search,
  Eye,
  Copy,
  RefreshCw,
  Database,
  Building2,
  UserCheck,
  Mail,
  CreditCard,
  Shield,
  FileText,
  Laptop,
  Users,
  ArrowLeft,
} from "lucide-react";
import formationAPI from "../services/formationApi";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

// Map des icônes (pour l'affichage)
const getIconComponent = (iconName) => {
  switch (iconName) {
    case "UserCheck":
      return <UserCheck size={18} />;
    case "Mail":
      return <Mail size={18} />;
    case "CreditCard":
      return <CreditCard size={18} />;
    case "Laptop":
      return <Laptop size={18} />;
    case "FileText":
      return <FileText size={18} />;
    case "Shield":
      return <Shield size={18} />;
    default:
      return <Building2 size={18} />;
  }
};

const FormationManagement = () => {
  const [formations, setFormations] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingFormation, setEditingFormation] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedService, setSelectedService] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [showDetails, setShowDetails] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [apprenantsCount, setApprenantsCount] = useState({});

  const [formData, setFormData] = useState({
    titre: "",
    description: "",
    domaine: "",
    duree: "",
    dateDebut: "",
    statut: "actif",
    participants: 0,
  });

  // Couleurs personnalisées
  const primaryColor = "#FFE082";
  const primaryLight = "#FFFBEB";

  useEffect(() => {
    loadFormations();
    loadServices();
    loadApprenantsAffectations();
  }, []);

  // Charger les formations
  const loadFormations = async () => {
    setLoading(true);
    try {
      const data = await formationAPI.getAllFormations();
      setFormations(data);
    } catch (error) {
      setError("Erreur lors du chargement des formations");
    } finally {
      setLoading(false);
    }
  };

  // Charger les services depuis l'API
  const loadServices = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/services`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success && response.data.data) {
        setServices(response.data.data);
      } else {
        setServices([]);
      }
    } catch (error) {
      console.error("Erreur chargement services:", error);
      setServices([]);
    }
  };

  // Charger le nombre réel d'apprenants affectés à chaque formation
  const loadApprenantsAffectations = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/affectations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        const affectations = response.data.data;

        // Filtrer uniquement les affectations des apprenants
        const apprenantsAffectations = affectations.filter(
          (a) => a.userType === "apprenants",
        );

        // Compter le nombre d'apprenants par formation
        const countMap = {};
        apprenantsAffectations.forEach((affectation) => {
          const formationId = affectation.formationId;
          if (!countMap[formationId]) {
            countMap[formationId] = 0;
          }
          countMap[formationId]++;
        });

        setApprenantsCount(countMap);
        console.log("📊 Nombre d'apprenants par formation:", countMap);
      }
    } catch (error) {
      console.error("Erreur chargement affectations:", error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const openAddModal = (serviceName = "") => {
    setFormData({
      titre: "",
      description: "",
      domaine: serviceName,
      duree: "",
      dateDebut: "",
      statut: "actif",
      participants: 0,
    });
    setEditingFormation(null);
    setShowModal(true);
  };

  const openEditModal = (formation) => {
    setEditingFormation(formation);
    setFormData({
      titre: formation.titre,
      description: formation.description,
      domaine: formation.domaine,
      duree: formation.duree,
      dateDebut: formation.dateDebut ? formation.dateDebut.split("T")[0] : "",
      statut: formation.statut || "actif",
      participants: formation.participants || 0,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingFormation(null);
    setFormData({
      titre: "",
      description: "",
      domaine: "",
      duree: "",
      dateDebut: "",
      statut: "actif",
      participants: 0,
    });
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.titre ||
      !formData.description ||
      !formData.duree ||
      !formData.domaine ||
      !formData.dateDebut
    ) {
      setError("Veuillez remplir tous les champs obligatoires");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let result;

      const dataToSend = {
        titre: formData.titre,
        description: formData.description,
        domaine: formData.domaine,
        duree: formData.duree,
        dateDebut: formData.dateDebut,
        statut: formData.statut,
        participants: formData.participants || 0,
      };

      if (editingFormation) {
        result = await formationAPI.updateFormation(
          editingFormation._id,
          dataToSend,
        );
        if (result.success) {
          setSuccess("Formation modifiée avec succès !");
          await loadFormations();
          closeModal();
        } else {
          setError(result.message);
        }
      } else {
        result = await formationAPI.createFormation(dataToSend);
        if (result.success) {
          setSuccess(`Formation "${formData.titre}" ajoutée avec succès !`);
          await loadFormations();
          closeModal();
        } else {
          setError(result.message);
        }
      }

      if (result.success) {
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (error) {
      setError("Erreur: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (
      window.confirm("Êtes-vous sûr de vouloir supprimer cette formation ?")
    ) {
      setLoading(true);
      try {
        const result = await formationAPI.deleteFormation(id);
        if (result.success) {
          setSuccess("Formation supprimée avec succès !");
          await loadFormations();
          setTimeout(() => setSuccess(null), 3000);
        } else {
          setError(result.message);
        }
      } catch (error) {
        setError("Erreur lors de la suppression");
      } finally {
        setLoading(false);
      }
    }
  };

  const duplicateFormation = async (formation) => {
    setLoading(true);
    try {
      const newFormation = {
        titre: `${formation.titre} (Copie)`,
        description: formation.description,
        domaine: formation.domaine,
        duree: formation.duree,
        dateDebut: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0],
        statut: "actif",
        participants: 0,
      };

      const result = await formationAPI.createFormation(newFormation);
      if (result.success) {
        setSuccess("Formation dupliquée avec succès !");
        await loadFormations();
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(result.message);
      }
    } catch (error) {
      setError("Erreur lors de la duplication");
    } finally {
      setLoading(false);
    }
  };

  const toggleStatut = async (formation) => {
    setLoading(true);
    try {
      const newStatut = formation.statut === "actif" ? "inactif" : "actif";
      const result = await formationAPI.updateFormation(formation._id, {
        statut: newStatut,
      });
      if (result.success) {
        setSuccess(
          `Formation ${newStatut === "actif" ? "activée" : "désactivée"} avec succès !`,
        );
        await loadFormations();
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(result.message);
      }
    } catch (error) {
      setError("Erreur lors du changement de statut");
    } finally {
      setLoading(false);
    }
  };

  const filteredFormations = formations.filter((f) => {
    const matchesSearch =
      f.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesService = !selectedService || f.domaine === selectedService;
    const matchesStatus =
      selectedStatus === "all" || f.statut === selectedStatus;
    return matchesSearch && matchesService && matchesStatus;
  });

  const getServiceIcon = (serviceNom) => {
    const service = services.find((s) => s.nom === serviceNom);
    return getIconComponent(service?.icon || "Building2");
  };

  const getStatutBadge = (statut) => {
    if (statut === "actif") {
      return (
        <span className="px-2 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-medium">
          Actif
        </span>
      );
    }
    return (
      <span className="px-2 py-1 bg-gray-100 text-gray-500 rounded-lg text-xs font-medium">
        Inactif
      </span>
    );
  };

  // Obtenir le nombre réel d'apprenants pour une formation
  const getRealApprenantsCount = (formationId) => {
    return apprenantsCount[formationId] || 0;
  };

  const totalFormations = formations.length;
  const activeFormations = formations.filter(
    (f) => f.statut === "actif",
  ).length;
  const servicesCouverts = new Set(
    formations.map((f) => f.domaine).filter(Boolean),
  ).size;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[1400px] mx-auto p-5">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-1">
            Gestion des Formations
          </h1>
          <p className="text-sm text-gray-500">Algérie Poste - Béjaïa</p>
        </div>

        {/* 3 Stats Cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">
              TOTAL FORMATIONS
            </p>
            <p className="text-3xl font-bold text-gray-800">
              {totalFormations}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">
              FORMATIONS ACTIVES
            </p>
            <p className="text-3xl font-bold text-green-500">
              {activeFormations}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">
              SERVICES COUVERTS
            </p>
            <p className="text-3xl font-bold" style={{ color: "#FFC107" }}>
              {servicesCouverts}/{services.length}
            </p>
          </div>
        </div>

        {/* Messages */}
        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm flex items-center gap-2">
            <CheckCircle size={16} /> {success}
          </div>
        )}
        {error && !showModal && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm flex items-center gap-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {/* Interface en 2 colonnes */}
        <div className="flex gap-6">
          {/* COLONNE GAUCHE - Liste des services (30%) */}
          <div className="w-[30%] bg-white rounded-xl border border-gray-200 overflow-hidden h-fit">
            <div
              className="p-4 border-b border-gray-200"
              style={{ backgroundColor: primaryLight }}
            >
              <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <Building2 size={16} /> Services d'Algérie Poste
              </h2>
            </div>
            <div className="divide-y divide-gray-100">
              {services.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-gray-400 text-xs">
                    Aucun service disponible
                  </p>
                  <p className="text-gray-400 text-xs mt-1">
                    Créez des services dans l'onglet "Services"
                  </p>
                </div>
              ) : (
                services.map((service) => {
                  const formationsCount = formations.filter(
                    (f) => f.domaine === service.nom,
                  ).length;
                  const activeCount = formations.filter(
                    (f) => f.domaine === service.nom && f.statut === "actif",
                  ).length;

                  return (
                    <div
                      key={service._id || service.id}
                      className="p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-gray-500">
                            {getIconComponent(service.icon)}
                          </span>
                          <div>
                            <p className="text-sm font-medium text-gray-800">
                              {service.nom}
                            </p>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {activeCount} active
                              {activeCount !== 1 ? "s" : ""} / {formationsCount}{" "}
                              totale{formationsCount !== 1 ? "s" : ""}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => openAddModal(service.nom)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                          style={{
                            backgroundColor: primaryLight,
                            color: "#FFC107",
                          }}
                          title="Ajouter une formation"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* COLONNE DROITE - Liste des formations (70%) */}
          <div className="w-[70%] bg-white rounded-xl border border-gray-200 overflow-hidden">
            {/* Barre de filtres */}
            <div
              className="p-4 border-b border-gray-200"
              style={{ backgroundColor: primaryLight }}
            >
              <div className="flex flex-wrap justify-between items-center gap-3">
                <button
                  onClick={() => openAddModal("")}
                  className="text-gray-900 px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors hover:opacity-80 font-medium"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Plus size={14} />
                  Nouvelle formation
                </button>

                <div className="flex gap-2">
                  <div className="relative">
                    <Search
                      className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400"
                      size={14}
                    />
                    <input
                      type="text"
                      placeholder="Rechercher..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-7 pr-2 py-1.5 border border-gray-200 rounded-lg text-xs w-40 bg-white"
                    />
                  </div>

                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white"
                  >
                    <option value="all">Tous statuts</option>
                    <option value="actif">Actifs</option>
                    <option value="inactif">Inactifs</option>
                  </select>

                  <select
                    value={selectedService}
                    onChange={(e) => setSelectedService(e.target.value)}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white"
                  >
                    <option value="">Tous les services</option>
                    {services.map((service) => (
                      <option
                        key={service._id || service.id}
                        value={service.nom}
                      >
                        {service.nom}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={() => {
                      loadFormations();
                      loadApprenantsAffectations();
                    }}
                    className="p-1.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <RefreshCw size={14} />
                  </button>
                </div>
              </div>
            </div>

            {/* Liste des formations */}
            <div className="p-4">
              {loading && (
                <div className="text-center py-10">
                  <RefreshCw
                    className="mx-auto text-gray-300 animate-spin"
                    size={32}
                  />
                  <p className="text-gray-400 text-xs mt-2">Chargement...</p>
                </div>
              )}

              {!loading && filteredFormations.length === 0 && (
                <div className="text-center py-10">
                  <Database className="mx-auto text-gray-200" size={40} />
                  <p className="text-gray-400 text-xs mt-2">
                    Aucune formation trouvée
                  </p>
                </div>
              )}

              {!loading && filteredFormations.length > 0 && (
                <div className="space-y-3">
                  {filteredFormations.map((formation) => (
                    <div
                      key={formation._id}
                      className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            {getServiceIcon(formation.domaine)}
                            <span className="text-xs text-gray-500">
                              {formation.domaine}
                            </span>
                          </div>
                          <h4 className="font-semibold text-gray-800">
                            {formation.titre}
                          </h4>
                        </div>
                        {getStatutBadge(formation.statut)}
                      </div>

                      <p className="text-gray-500 text-xs mb-3 leading-relaxed line-clamp-2">
                        {formation.description}
                      </p>

                      <div className="flex items-center justify-between text-xs text-gray-400 mb-3">
                        <div className="flex items-center gap-2">
                          <Clock size={12} />
                          <span>⏱️ {formation.duree}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users size={12} />
                          <span>
                            👥 {getRealApprenantsCount(formation._id)}{" "}
                            apprenant(s) affecté(s)
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar size={12} />
                          <span>
                            📅{" "}
                            {formation.dateDebut
                              ? new Date(
                                  formation.dateDebut,
                                ).toLocaleDateString()
                              : "À venir"}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2 pt-3 border-t border-gray-100">
                        <button
                          onClick={() => setShowDetails(formation)}
                          className="flex-1 py-1.5 bg-gray-50 rounded-md text-xs flex items-center justify-center gap-1 hover:bg-gray-100 transition-colors"
                        >
                          <Eye size={10} /> Détails
                        </button>
                        <button
                          onClick={() => duplicateFormation(formation)}
                          className="p-1.5 bg-gray-50 rounded-md hover:bg-gray-100 transition-colors"
                          title="Dupliquer"
                        >
                          <Copy size={12} />
                        </button>
                        <button
                          onClick={() => toggleStatut(formation)}
                          className="p-1.5 bg-gray-50 rounded-md hover:bg-gray-100 transition-colors"
                          title={
                            formation.statut === "actif"
                              ? "Désactiver"
                              : "Activer"
                          }
                        >
                          {formation.statut === "actif" ? (
                            <X size={12} />
                          ) : (
                            <CheckCircle size={12} />
                          )}
                        </button>
                        <button
                          onClick={() => openEditModal(formation)}
                          className="p-1.5 bg-gray-50 rounded-md transition-colors"
                          style={{ color: "#FFC107" }}
                          title="Modifier"
                        >
                          <Edit size={12} />
                        </button>
                        <button
                          onClick={() => handleDelete(formation._id)}
                          className="p-1.5 bg-gray-50 rounded-md text-red-500 hover:bg-red-50 transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL Formulaire */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-gray-200 flex items-center gap-3">
              <button
                onClick={closeModal}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                title="Fermer"
              >
                <ArrowLeft size={20} className="text-gray-500" />
              </button>
              <h3 className="text-lg font-semibold text-gray-800">
                {editingFormation
                  ? "Modifier la formation"
                  : "Nouvelle formation"}
              </h3>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <form
                id="formation-form"
                onSubmit={handleSubmit}
                className="flex flex-col gap-5"
              >
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 text-sm flex items-center gap-2">
                    <AlertCircle size={16} /> {error}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Titre de la formation{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="titre"
                    value={formData.titre}
                    onChange={handleInputChange}
                    placeholder="Ex: Formation Excel Avancé"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="4"
                    placeholder="Décrivez le contenu de la formation..."
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent resize-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Service concerné <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="domaine"
                    value={formData.domaine}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    required
                  >
                    <option value="">Sélectionner un service</option>
                    {services.map((service) => (
                      <option
                        key={service._id || service.id}
                        value={service.nom}
                      >
                        {service.nom}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Durée <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="duree"
                      value={formData.duree}
                      onChange={handleInputChange}
                      placeholder="Ex: 3 mois"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date de début <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="dateDebut"
                      value={formData.dateDebut}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre de participants (estimation)
                  </label>
                  <input
                    type="number"
                    name="participants"
                    value={formData.participants}
                    onChange={handleInputChange}
                    min="0"
                    placeholder="0"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    ⚠️ Le nombre réel d'apprenants sera mis à jour
                    automatiquement selon les affectations
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Statut
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="statut"
                        value="actif"
                        checked={formData.statut === "actif"}
                        onChange={handleInputChange}
                        className="w-4 h-4"
                        style={{ accentColor: "#FFC107" }}
                      />
                      <span className="text-sm text-gray-700">Actif</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="statut"
                        value="inactif"
                        checked={formData.statut === "inactif"}
                        onChange={handleInputChange}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-gray-700">Inactif</span>
                    </label>
                  </div>
                </div>
              </form>
            </div>

            <div className="p-5 border-t border-gray-200 bg-gray-50 rounded-b-2xl flex gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="flex-1 py-2.5 bg-white border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                form="formation-form"
                disabled={loading}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium text-gray-900 transition-colors hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: primaryColor }}
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <RefreshCw size={16} className="animate-spin" />
                    Traitement...
                  </div>
                ) : editingFormation ? (
                  "Modifier"
                ) : (
                  "Créer"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL Détails */}
      {showDetails && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                {getServiceIcon(showDetails.domaine)} {showDetails.titre}
              </h3>
              <button
                onClick={() => setShowDetails(null)}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-gray-400 text-xs mb-1">Description</p>
                  <p className="text-gray-600 text-sm">
                    {showDetails.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 p-4 bg-gray-50 rounded-xl">
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Durée</p>
                    <p className="font-medium text-gray-800">
                      {showDetails.duree}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Service</p>
                    <p className="font-medium text-gray-800">
                      {showDetails.domaine}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs mb-1">
                      Apprenants affectés
                    </p>
                    <p className="font-medium text-gray-800">
                      👥 {getRealApprenantsCount(showDetails._id)} apprenant(s)
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Date début</p>
                    <p className="font-medium text-gray-800">
                      {showDetails.dateDebut
                        ? new Date(showDetails.dateDebut).toLocaleDateString()
                        : "À venir"}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Statut</p>
                    {getStatutBadge(showDetails.statut)}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-gray-200 bg-gray-50 rounded-b-2xl flex justify-end">
              <button
                onClick={() => setShowDetails(null)}
                className="px-5 py-2 rounded-xl text-sm font-medium text-gray-900 transition-colors hover:opacity-80"
                style={{ backgroundColor: primaryColor }}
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

export default FormationManagement;
