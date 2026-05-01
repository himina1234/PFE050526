// ServiceManagement.js - Version sans icône dans le formulaire
import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit,
  Trash2,
  X,
  CheckCircle,
  AlertCircle,
  Search,
  Eye,
  RefreshCw,
  Database,
  Building2,
  UserCheck,
  Mail,
  CreditCard,
  Shield,
  FileText,
  Laptop,
  ArrowLeft,
} from "lucide-react";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

// SERVICES PAR DÉFAUT
const DEFAULT_SERVICES = [
  {
    id: 1,
    nom: "RH & Moyens Généraux",
    description: "Gestion des ressources humaines et moyens généraux",
    icon: "UserCheck",
  },
  {
    id: 2,
    nom: "Exploitation des Services Postaux",
    description: "Gestion de l'exploitation des services postaux",
    icon: "Mail",
  },
  {
    id: 3,
    nom: "Services Monétiques & Financiers",
    description: "Gestion des services monétiques et financiers",
    icon: "CreditCard",
  },
  {
    id: 4,
    nom: "Informatique",
    description: "Gestion des systèmes informatiques",
    icon: "Laptop",
  },
  {
    id: 5,
    nom: "Budget & Comptabilité",
    description: "Gestion du budget et de la comptabilité",
    icon: "FileText",
  },
  {
    id: 6,
    nom: "Inspection",
    description: "Contrôle et inspection des services",
    icon: "Shield",
  },
];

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

const ServiceManagement = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showDetails, setShowDetails] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [stats, setStats] = useState({ apprenants: 0, formateurs: 0 });

  const [formData, setFormData] = useState({
    nom: "",
    description: "",
  });

  useEffect(() => {
    loadServices();
    loadStats();
  }, []);

  const loadServices = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/services`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success && response.data.data.length > 0) {
        setServices(response.data.data);
      } else {
        setServices(DEFAULT_SERVICES);
      }
    } catch (error) {
      console.error("Erreur chargement services:", error);
      setServices(DEFAULT_SERVICES);
      setError("Mode hors ligne - Services par défaut chargés");
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const token = localStorage.getItem("token");
      const usersResponse = await axios.get(`${API_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const users = usersResponse.data.data || [];
      const apprenants = users.filter((u) => u.role === "apprenant").length;
      const formateurs = users.filter((u) => u.role === "formateur").length;
      setStats({ apprenants, formateurs });
    } catch (error) {
      console.error("Erreur chargement stats:", error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const openAddModal = () => {
    setFormData({
      nom: "",
      description: "",
    });
    setEditingService(null);
    setShowModal(true);
  };

  const openEditModal = (service) => {
    setEditingService(service);
    setFormData({
      nom: service.nom,
      description: service.description || "",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingService(null);
    setFormData({
      nom: "",
      description: "",
    });
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.nom) {
      setError("Veuillez remplir le nom du service");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("token");
      const serviceData = {
        ...formData,
        icon: "Building2", // Icône par défaut
      };

      if (editingService) {
        const response = await axios.put(
          `${API_URL}/services/${editingService._id}`,
          serviceData,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        if (response.data.success) {
          setSuccess("Service modifié avec succès !");
          await loadServices();
          closeModal();
        }
      } else {
        const response = await axios.post(`${API_URL}/services`, serviceData, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.data.success) {
          setSuccess(`Service "${formData.nom}" ajouté !`);
          await loadServices();
          closeModal();
        }
      }
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error("Erreur:", error);
      setError(
        error.response?.data?.message || "Erreur lors de l'enregistrement",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (
      window.confirm("Supprimer ce service ? Cette action est irréversible.")
    ) {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const response = await axios.delete(`${API_URL}/services/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.data.success) {
          setSuccess("Service supprimé !");
          await loadServices();
          setTimeout(() => setSuccess(null), 3000);
        }
      } catch (error) {
        setError(
          error.response?.data?.message || "Erreur lors de la suppression",
        );
        setTimeout(() => setError(null), 3000);
      } finally {
        setLoading(false);
      }
    }
  };

  const filteredServices = services.filter((service) => {
    const matchesSearch =
      service.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.description?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const getServiceIcon = (iconName) => {
    return getIconComponent(iconName);
  };

  const primaryColor = "#FFC107";
  const primaryLight = "#FFFBEB";

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[1400px] mx-auto p-5">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-1">
            Gestion des Services
          </h1>
          <p className="text-sm text-gray-500">Algérie Poste - Béjaïa</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">
              TOTAL SERVICES
            </p>
            <p className="text-3xl font-bold text-gray-800">
              {services.length}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">
              APPRENANTS
            </p>
            <p className="text-3xl font-bold text-blue-500">
              {stats.apprenants}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">
              FORMATEURS
            </p>
            <p className="text-3xl font-bold text-green-500">
              {stats.formateurs}
            </p>
          </div>
        </div>

        {/* Messages */}
        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm flex items-center gap-2">
            <CheckCircle size={16} /> {success}
          </div>
        )}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm flex items-center gap-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {/* Barre de recherche et actions */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6">
          <div
            className="p-4 border-b border-gray-200"
            style={{ backgroundColor: primaryLight }}
          >
            <div className="flex flex-wrap justify-between items-center gap-3">
              <button
                onClick={openAddModal}
                className="text-black px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors hover:opacity-80 font-medium bg-[#FFE082]"
              >
                <Plus size={14} />
                Nouveau service
              </button>

              <div className="flex gap-2">
                <div className="relative">
                  <Search
                    className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400"
                    size={14}
                  />
                  <input
                    type="text"
                    placeholder="Rechercher un service..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-7 pr-2 py-1.5 border border-gray-200 rounded-lg text-xs w-64 bg-white"
                  />
                </div>
                <button
                  onClick={() => {
                    loadServices();
                    loadStats();
                  }}
                  className="p-1.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
                  title="Rafraîchir"
                >
                  <RefreshCw size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Liste des services */}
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

            {!loading && filteredServices.length === 0 && (
              <div className="text-center py-10">
                <Database className="mx-auto text-gray-200" size={40} />
                <p className="text-gray-400 text-xs mt-2">
                  Aucun service trouvé
                </p>
              </div>
            )}

            {!loading && filteredServices.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredServices.map((service) => (
                  <div
                    key={service._id || service.id}
                    className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow bg-white"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-lg bg-[#FFFBEB] flex items-center justify-center text-[#FFC107]">
                          {getServiceIcon(service.icon)}
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-800">
                            {service.nom}
                          </h4>
                        </div>
                      </div>
                    </div>

                    <p className="text-gray-500 text-xs mb-3 leading-relaxed line-clamp-2">
                      {service.description || "Aucune description"}
                    </p>

                    <div className="flex gap-2 pt-3 border-t border-gray-100">
                      <button
                        onClick={() => setShowDetails(service)}
                        className="flex-1 py-1.5 bg-gray-50 rounded-md text-xs flex items-center justify-center gap-1 hover:bg-gray-100 transition-colors"
                      >
                        <Eye size={10} /> Détails
                      </button>
                      <button
                        onClick={() => openEditModal(service)}
                        className="p-1.5 bg-gray-50 rounded-md transition-colors"
                        style={{ color: primaryColor }}
                        title="Modifier"
                      >
                        <Edit size={12} />
                      </button>
                      <button
                        onClick={() => handleDelete(service._id)}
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

      {/* MODAL Formulaire - Sans icône */}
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
                {editingService ? "Modifier le service" : "Nouveau service"}
              </h3>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <form
                id="service-form"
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
                    Nom du service <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="nom"
                    value={formData.nom}
                    onChange={handleInputChange}
                    placeholder="Ex: Service Client"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="4"
                    placeholder="Décrivez le service..."
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent resize-none"
                  />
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
                form="service-form"
                disabled={loading}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium text-gray-900 transition-colors hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed bg-[#FFE082]"
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <RefreshCw size={16} className="animate-spin" />
                    Traitement...
                  </div>
                ) : editingService ? (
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
                {getServiceIcon(showDetails.icon)} {showDetails.nom}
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
                    {showDetails.description || "Aucune description"}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-gray-200 bg-gray-50 rounded-b-2xl flex justify-end">
              <button
                onClick={() => setShowDetails(null)}
                className="px-5 py-2 rounded-xl text-sm font-medium text-gray-900 transition-colors"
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

export default ServiceManagement;
