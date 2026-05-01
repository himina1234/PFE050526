// pages/GestionAffectations.js
import React, { useState, useEffect } from "react";
import {
  Users,
  UserCheck,
  Building2,
  Calendar,
  Search,
  Plus,
  X,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Briefcase,
  Filter,
  ChevronRight,
  Clock,
  UserPlus,
  Trash2,
  Eye,
  Edit,
  CheckSquare,
  Square,
  CreditCard,
  Shield,
  FileText,
  Laptop,
  ChevronLeft,
  List,
  Grid,
  Eye as EyeIcon,
} from "lucide-react";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const GestionAffectations = () => {
  const [activeTab, setActiveTab] = useState("apprenants");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Données
  const [services, setServices] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [apprenants, setApprenants] = useState([]);
  const [formateursAlgeriePoste, setFormateursAlgeriePoste] = useState([]);
  const [affectations, setAffectations] = useState([]);

  // Filtres
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedServiceForModal, setSelectedServiceForModal] = useState(null);

  // Sélection multiple
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectAll, setSelectAll] = useState(false);

  // Modals
  const [showAffectationModal, setShowAffectationModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedAffectation, setSelectedAffectation] = useState(null);
  const [selectedType, setSelectedType] = useState("");

  // Popups
  const [showServicesPopup, setShowServicesPopup] = useState(false);
  const [selectedServiceDetail, setSelectedServiceDetail] = useState(null);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([loadServices(), loadAllUsers(), loadAffectations()]);
    } catch (error) {
      console.error("Erreur chargement:", error);
      setError("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  const loadServices = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/services`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success && response.data.data.length > 0) {
        setServices(response.data.data);
      }
    } catch (error) {
      console.error("Erreur chargement services:", error);
      setServices([]);
    }
  };

  const loadAllUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const users = response.data.data || [];
      setAllUsers(users);

      const apprenantsList = users.filter((user) => user.role === "apprenant");
      const formateursAPList = users.filter(
        (user) => user.role === "formateur",
      );

      setApprenants(apprenantsList);
      setFormateursAlgeriePoste(formateursAPList);
    } catch (error) {
      console.error("Erreur chargement utilisateurs:", error);
    }
  };

  const loadAffectations = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/affectations`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAffectations(response.data.data || []);
    } catch (error) {
      console.error("Erreur chargement affectations:", error);
      setAffectations([]);
    }
  };

  // Obtenir les IDs des utilisateurs déjà affectés
  const getAffectedApprenantIds = () => {
    return affectations
      .filter((a) => a.userType === "apprenants" && a.statut === "active")
      .map((a) => a.userId);
  };

  const getAffectedFormateurIds = () => {
    return affectations
      .filter((a) => a.userType === "formateurs-ap" && a.statut === "active")
      .map((a) => a.userId);
  };

  // Filtrer les non affectés
  const getNonAffectedApprenants = () => {
    const affectedIds = getAffectedApprenantIds();
    return apprenants.filter(
      (user) => !affectedIds.includes(user.id || user._id),
    );
  };

  const getNonAffectedFormateurs = () => {
    const affectedIds = getAffectedFormateurIds();
    return formateursAlgeriePoste.filter(
      (user) => !affectedIds.includes(user.id || user._id),
    );
  };

  const getUsersToDisplay = () => {
    if (activeTab === "apprenants") {
      return getNonAffectedApprenants();
    }
    return getNonAffectedFormateurs();
  };

  const filteredUsers = getUsersToDisplay().filter((user) => {
    const fullName = `${user.prenom || ""} ${user.nom || ""}`.toLowerCase();
    const email = (user.email || "").toLowerCase();
    const search = searchTerm.toLowerCase();
    const matricule = (user.matricule || "").toLowerCase();

    return (
      fullName.includes(search) ||
      email.includes(search) ||
      matricule.includes(search)
    );
  });

  const enableSelectionMode = () => {
    setSelectionMode(true);
    setSelectedUsers([]);
    setSelectAll(false);
  };

  const disableSelectionMode = () => {
    setSelectionMode(false);
    setSelectedUsers([]);
    setSelectAll(false);
  };

  const toggleUserSelection = (userId) => {
    if (selectedUsers.includes(userId)) {
      setSelectedUsers(selectedUsers.filter((id) => id !== userId));
    } else {
      setSelectedUsers([...selectedUsers, userId]);
    }
  };

  const toggleSelectAll = () => {
    if (selectAll) {
      setSelectedUsers([]);
    } else {
      const allUserIds = filteredUsers.map((user) => user.id || user._id);
      setSelectedUsers(allUserIds);
    }
    setSelectAll(!selectAll);
  };

  const handleAnnulerAffectation = async (affectation) => {
    setSelectedAffectation(affectation);
    setShowCancelModal(true);
  };

  const confirmAnnulation = async () => {
    if (!selectedAffectation) return;

    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(
        `${API_URL}/affectations/${selectedAffectation._id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (response.data.success) {
        setSuccess(`✅ ${selectedAffectation.userNom} a été retiré du service`);
        await loadAffectations();
        await loadAllUsers();
        setShowCancelModal(false);
        setSelectedAffectation(null);
        setSelectedServiceDetail(null);
        setTimeout(() => setSuccess(null), 3000);
      } else {
        throw new Error(response.data.message || "Erreur lors de l'annulation");
      }
    } catch (error) {
      console.error("Erreur annulation:", error);
      setError(
        error.response?.data?.message ||
          "Erreur lors de l'annulation de l'affectation",
      );
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleAffectationFormateur = async () => {
    if (!selectedServiceForModal) {
      setError("Veuillez sélectionner un service");
      return;
    }

    if (selectedUsers.length === 0) {
      setError("Veuillez sélectionner un formateur");
      return;
    }

    const hasFormateurAP = affectations.some(
      (a) =>
        a.serviceId === selectedServiceForModal.nom &&
        a.userType === "formateurs-ap" &&
        a.statut === "active",
    );

    if (hasFormateurAP) {
      setError("❌ Ce service a déjà un formateur AP affecté.");
      setTimeout(() => setError(null), 4000);
      return;
    }

    setLoading(true);
    const userId = selectedUsers[0];
    const user = getNonAffectedFormateurs().find(
      (u) => (u.id || u._id) === userId,
    );

    try {
      const token = localStorage.getItem("token");
      const affectationData = {
        userId: userId,
        userNom: `${user.prenom || ""} ${user.nom || ""}`.trim(),
        userType: "formateurs-ap",
        serviceId: selectedServiceForModal.nom,
        serviceNom: selectedServiceForModal.nom,
        dateAffectation: new Date(),
        statut: "active",
      };

      await axios.post(`${API_URL}/affectations`, affectationData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setSuccess(
        `✅ Formateur "${affectationData.userNom}" affecté au service "${selectedServiceForModal.nom}"`,
      );
      await loadAffectations();
      await loadAllUsers();
      setShowAffectationModal(false);
      setSelectedUsers([]);
      setSelectedServiceForModal(null);
      disableSelectionMode();
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error("Erreur affectation:", error);
      setError(error.response?.data?.message || "Erreur lors de l'affectation");
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleAffectationMultiple = async () => {
    if (!selectedServiceForModal) {
      setError("Veuillez sélectionner un service");
      return;
    }

    if (selectedUsers.length === 0) {
      setError("Veuillez sélectionner au moins un apprenant");
      return;
    }

    setLoading(true);
    let successCount = 0;
    let errorCount = 0;

    for (const userId of selectedUsers) {
      const user = getNonAffectedApprenants().find(
        (u) => (u.id || u._id) === userId,
      );
      if (!user) continue;

      try {
        const token = localStorage.getItem("token");
        const affectationData = {
          userId: userId,
          userNom: `${user.prenom || ""} ${user.nom || ""}`.trim(),
          userType: "apprenants",
          serviceId: selectedServiceForModal.nom,
          serviceNom: selectedServiceForModal.nom,
          dateAffectation: new Date(),
          statut: "active",
        };

        await axios.post(`${API_URL}/affectations`, affectationData, {
          headers: { Authorization: `Bearer ${token}` },
        });
        successCount++;
      } catch (error) {
        errorCount++;
        console.error(`Erreur affectation pour ${user.nom}:`, error);
      }
    }

    await loadAffectations();
    await loadAllUsers();

    if (successCount > 0) {
      setSuccess(
        `✅ ${successCount} apprenant(s) affecté(s) au service "${selectedServiceForModal.nom}"`,
      );
    } else {
      setError(`❌ Aucun apprenant n'a pu être affecté.`);
    }

    setShowAffectationModal(false);
    setSelectedUsers([]);
    setSelectedServiceForModal(null);
    disableSelectionMode();
    setTimeout(() => {
      setSuccess(null);
      setError(null);
    }, 5000);
    setLoading(false);
  };

  const getServiceIcon = (iconName) => {
    switch (iconName) {
      case "UserCheck":
        return <UserCheck size={16} className="text-blue-500" />;
      case "Mail":
        return <Mail size={16} className="text-green-500" />;
      case "CreditCard":
        return <CreditCard size={16} className="text-purple-500" />;
      case "Laptop":
        return <Laptop size={16} className="text-cyan-500" />;
      case "FileText":
        return <FileText size={16} className="text-orange-500" />;
      case "Shield":
        return <Shield size={16} className="text-red-500" />;
      default:
        return <Building2 size={16} className="text-gray-500" />;
    }
  };

  // Obtenir les apprenants affectés à un service
  const getApprenantsForService = (serviceNom) => {
    return affectations
      .filter(
        (a) =>
          a.serviceId === serviceNom &&
          a.userType === "apprenants" &&
          a.statut === "active",
      )
      .map((a) => {
        const user = allUsers.find((u) => (u.id || u._id) === a.userId);
        return {
          ...a,
          user: user || {
            nom: a.userNom,
            prenom: "",
            email: "",
            matricule: "",
          },
        };
      });
  };

  // Obtenir le formateur d'un service
  const getFormateurForService = (serviceNom) => {
    const affectation = affectations.find(
      (a) =>
        a.serviceId === serviceNom &&
        a.userType === "formateurs-ap" &&
        a.statut === "active",
    );
    if (affectation) {
      const user = allUsers.find((u) => (u.id || u._id) === affectation.userId);
      return {
        ...affectation,
        user: user || {
          nom: affectation.userNom,
          prenom: "",
          email: "",
          matricule: "",
        },
      };
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[1400px] mx-auto p-5">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-1">
            Gestion des Affectations
          </h1>
          <p className="text-sm text-gray-500">
            Affectez des apprenants et formateurs aux services
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-xs text-gray-400 uppercase mb-1">
              Total Services
            </p>
            <p className="text-2xl font-bold text-gray-800">
              {services.length}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-xs text-gray-400 uppercase mb-1">Apprenants</p>
            <p className="text-2xl font-bold text-blue-500">
              {apprenants.length}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-xs text-gray-400 uppercase mb-1">Formateurs</p>
            <p className="text-2xl font-bold text-green-500">
              {formateursAlgeriePoste.length}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-xs text-gray-400 uppercase mb-1">Affectations</p>
            <p className="text-2xl font-bold text-purple-500">
              {affectations.filter((a) => a.statut === "active").length}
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

        {/* Section principale */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-200 bg-[#FFFBEB]">
            <div className="flex justify-between items-center">
              <h2 className="text-md font-semibold text-gray-800 flex items-center gap-2">
                <Users size={18} className="text-[#FFC107]" />
                Personnes à affecter
              </h2>
              <button
                onClick={() => setShowServicesPopup(true)}
                className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-700 flex items-center gap-1 hover:bg-gray-50 transition-colors"
              >
                <Building2 size={14} />
                Voir les affectations
              </button>
            </div>
          </div>

          <div className="p-4">
            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-200">
              <button
                onClick={() => {
                  setActiveTab("apprenants");
                  disableSelectionMode();
                }}
                className={`px-6 py-3 text-sm font-medium transition-colors flex items-center gap-2 ${
                  activeTab === "apprenants"
                    ? "border-b-2 text-[#FFC107] border-[#FFC107]"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <GraduationCap size={16} />
                Apprenants disponibles ({getNonAffectedApprenants().length})
              </button>
              <button
                onClick={() => {
                  setActiveTab("formateurs-ap");
                  disableSelectionMode();
                }}
                className={`px-6 py-3 text-sm font-medium transition-colors flex items-center gap-2 ${
                  activeTab === "formateurs-ap"
                    ? "border-b-2 text-[#FFC107] border-[#FFC107]"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <UserCheck size={16} />
                Formateurs disponibles ({getNonAffectedFormateurs().length})
              </button>
            </div>

            {/* Barre de recherche */}
            <div className="mb-6 flex flex-wrap justify-between items-center gap-3">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Rechercher par nom, email ou matricule..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    loadAllData();
                    disableSelectionMode();
                  }}
                  className="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
                  title="Rafraîchir"
                >
                  <RefreshCw size={18} />
                </button>
              </div>
            </div>

            {/* Boutons d'action pour les apprenants */}
            {activeTab === "apprenants" && (
              <div className="mb-4 flex gap-2">
                {!selectionMode ? (
                  <button
                    onClick={enableSelectionMode}
                    disabled={getNonAffectedApprenants().length === 0}
                    className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors ${
                      getNonAffectedApprenants().length > 0
                        ? "bg-[#FFE082] text-gray-900 hover:opacity-80"
                        : "bg-gray-200 text-gray-500 cursor-not-allowed"
                    }`}
                  >
                    <UserPlus size={16} />
                    Sélectionner des apprenants
                  </button>
                ) : (
                  <>
                    <button
                      onClick={disableSelectionMode}
                      className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-gray-300 transition-colors"
                    >
                      <X size={16} />
                      Annuler la sélection
                    </button>
                    {selectedUsers.length > 0 && (
                      <button
                        onClick={() => {
                          setSelectedType("apprenants");
                          setShowAffectationModal(true);
                        }}
                        className="px-4 py-2 bg-[#FFE082] text-gray-900 rounded-lg text-sm font-medium flex items-center gap-2 hover:opacity-80 transition-colors"
                      >
                        <CheckCircle size={16} />
                        Affecter {selectedUsers.length} apprenant(s)
                      </button>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Liste des utilisateurs disponibles */}
            {loading ? (
              <div className="text-center py-10">
                <RefreshCw
                  className="mx-auto text-gray-300 animate-spin"
                  size={40}
                />
                <p className="text-gray-400 text-sm mt-3">Chargement...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredUsers.map((user) => {
                  const fullName =
                    `${user.prenom || ""} ${user.nom || ""}`.trim();
                  const userId = user.id || user._id;
                  const isSelected = selectedUsers.includes(userId);

                  return (
                    <div
                      key={userId}
                      className={`bg-white rounded-xl border overflow-hidden hover:shadow-md transition-shadow ${
                        isSelected
                          ? "border-[#FFC107] ring-2 ring-[#FFC107]/20"
                          : "border-gray-200"
                      }`}
                    >
                      <div className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-3">
                            {selectionMode && activeTab === "apprenants" && (
                              <button
                                onClick={() => toggleUserSelection(userId)}
                                className="flex-shrink-0"
                              >
                                {isSelected ? (
                                  <CheckSquare
                                    size={20}
                                    className="text-[#FFC107]"
                                  />
                                ) : (
                                  <Square size={20} className="text-gray-400" />
                                )}
                              </button>
                            )}
                            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                              {activeTab === "apprenants" ? (
                                <GraduationCap
                                  size={20}
                                  className="text-blue-500"
                                />
                              ) : (
                                <Briefcase
                                  size={20}
                                  className="text-green-500"
                                />
                              )}
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-800">
                                {fullName || user.nom}
                              </h3>
                              <p className="text-xs text-gray-500">
                                {user.email}
                              </p>
                              <p className="text-xs text-gray-400 font-mono mt-1">
                                Matricule: {user.matricule}
                              </p>
                            </div>
                          </div>
                          {activeTab === "formateurs-ap" && (
                            <button
                              onClick={() => {
                                setSelectedUsers([userId]);
                                setSelectedType("formateurs-ap");
                                setShowAffectationModal(true);
                              }}
                              className="px-3 py-1.5 bg-[#FFE082] text-gray-900 rounded-lg text-xs font-medium flex items-center gap-1 hover:opacity-80 transition-colors"
                            >
                              <UserPlus size={12} />
                              Affecter
                            </button>
                          )}
                        </div>

                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <p className="text-xs text-gray-400 flex items-center gap-1">
                            <Clock size={12} />
                            En attente d'affectation
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {!loading &&
              filteredUsers.length === 0 &&
              activeTab === "apprenants" && (
                <div className="text-center py-12 bg-white rounded-xl">
                  <Users className="mx-auto text-gray-300 mb-3" size={48} />
                  <p className="text-gray-500">
                    {searchTerm ? (
                      <>Aucun résultat pour "{searchTerm}"</>
                    ) : (
                      <>Tous les apprenants ont déjà été affectés !</>
                    )}
                  </p>
                </div>
              )}

            {!loading &&
              filteredUsers.length === 0 &&
              activeTab === "formateurs-ap" && (
                <div className="text-center py-12 bg-white rounded-xl">
                  <Users className="mx-auto text-gray-300 mb-3" size={48} />
                  <p className="text-gray-500">
                    {searchTerm ? (
                      <>Aucun résultat pour "{searchTerm}"</>
                    ) : (
                      <>Tous les formateurs ont déjà été affectés !</>
                    )}
                  </p>
                </div>
              )}
          </div>
        </div>
      </div>

      {/* POPUP : Liste des services */}
      {showServicesPopup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl max-h-[80vh] flex flex-col">
            <div className="p-5 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <Building2 size={20} className="text-[#FFC107]" />
                Services
              </h3>
              <button
                onClick={() => {
                  setShowServicesPopup(false);
                  setSelectedServiceDetail(null);
                }}
                className="p-1 hover:bg-gray-100 rounded-lg"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {services.length === 0 ? (
                <div className="text-center py-8">
                  <Building2 className="mx-auto text-gray-300 mb-2" size={48} />
                  <p className="text-gray-500">Aucun service disponible</p>
                </div>
              ) : !selectedServiceDetail ? (
                // Vue liste des services
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {services.map((service) => {
                    const apprenantsCount = getApprenantsForService(
                      service.nom,
                    ).length;
                    const formateur = getFormateurForService(service.nom);

                    return (
                      <button
                        key={service._id}
                        onClick={() => setSelectedServiceDetail(service)}
                        className="p-4 rounded-xl border border-gray-200 bg-white hover:border-[#FFC107] hover:bg-[#FFFBEB] transition-all text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          {getServiceIcon(service.icon)}
                          <span className="font-medium text-gray-800">
                            {service.nom}
                          </span>
                        </div>
                        <div className="text-sm text-gray-500 space-y-1">
                          <div className="flex items-center justify-between">
                            <span>📚 {apprenantsCount} apprenant(s)</span>
                            <ChevronRight size={16} className="text-gray-400" />
                          </div>
                          {formateur ? (
                            <div className="text-green-600">
                              👨‍🏫 {formateur.userNom}
                            </div>
                          ) : (
                            <div className="text-gray-400">
                              👨‍🏫 Aucun formateur
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                // Vue détail d'un service avec les personnes affectées
                <div>
                  <button
                    onClick={() => setSelectedServiceDetail(null)}
                    className="mb-4 flex items-center gap-1 text-sm text-[#FFC107] hover:underline"
                  >
                    <ChevronLeft size={16} />
                    Retour à la liste
                  </button>

                  <div className="border border-gray-200 rounded-xl overflow-hidden">
                    <div className="p-4 bg-[#FFFBEB] border-b border-gray-200">
                      <div className="flex items-center gap-2">
                        {getServiceIcon(selectedServiceDetail.icon)}
                        <h3 className="font-semibold text-gray-800 text-lg">
                          {selectedServiceDetail.nom}
                        </h3>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Apprenants affectés */}
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                            <GraduationCap
                              size={16}
                              className="text-blue-500"
                            />
                            Apprenants affectés (
                            {
                              getApprenantsForService(selectedServiceDetail.nom)
                                .length
                            }
                            )
                          </h4>
                          {getApprenantsForService(selectedServiceDetail.nom)
                            .length > 0 ? (
                            <div className="space-y-2 max-h-96 overflow-y-auto">
                              {getApprenantsForService(
                                selectedServiceDetail.nom,
                              ).map((affectation) => (
                                <div
                                  key={affectation._id}
                                  className="bg-gray-50 rounded-lg p-3 flex justify-between items-center"
                                >
                                  <div>
                                    <p className="font-medium text-gray-800 text-sm">
                                      {affectation.userNom}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                      {affectation.user?.email || ""}
                                    </p>
                                    <p className="text-xs text-gray-400 font-mono">
                                      Matricule:{" "}
                                      {affectation.user?.matricule || ""}
                                    </p>
                                  </div>
                                  <button
                                    onClick={() => {
                                      handleAnnulerAffectation(affectation);
                                    }}
                                    className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Retirer ce service"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-gray-500 text-sm text-center py-4 bg-gray-50 rounded-lg">
                              Aucun apprenant affecté
                            </p>
                          )}
                        </div>

                        {/* Formateur affecté */}
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                            <UserCheck size={16} className="text-green-500" />
                            Formateur AP affecté
                          </h4>
                          {getFormateurForService(selectedServiceDetail.nom) ? (
                            <div className="bg-gray-50 rounded-lg p-3 flex justify-between items-center">
                              <div>
                                <p className="font-medium text-gray-800 text-sm">
                                  {
                                    getFormateurForService(
                                      selectedServiceDetail.nom,
                                    ).userNom
                                  }
                                </p>
                                <p className="text-xs text-gray-500">
                                  {getFormateurForService(
                                    selectedServiceDetail.nom,
                                  ).user?.email || ""}
                                </p>
                                <p className="text-xs text-gray-400 font-mono">
                                  Matricule:{" "}
                                  {getFormateurForService(
                                    selectedServiceDetail.nom,
                                  ).user?.matricule || ""}
                                </p>
                              </div>
                              <button
                                onClick={() => {
                                  handleAnnulerAffectation(
                                    getFormateurForService(
                                      selectedServiceDetail.nom,
                                    ),
                                  );
                                }}
                                className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                                title="Retirer ce formateur"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          ) : (
                            <p className="text-gray-500 text-sm text-center py-4 bg-gray-50 rounded-lg">
                              Aucun formateur affecté
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="p-5 border-t border-gray-200 bg-gray-50 rounded-b-2xl flex justify-end">
              <button
                onClick={() => {
                  setShowServicesPopup(false);
                  setSelectedServiceDetail(null);
                }}
                className="px-5 py-2 rounded-xl text-sm font-medium text-gray-900 bg-[#FFE082] hover:opacity-80 transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL : Choix du service pour l'affectation */}
      {showAffectationModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl">
            <div className="p-5 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <UserPlus size={20} className="text-[#FFC107]" />
                Choisir un service
              </h3>
              <button
                onClick={() => {
                  setShowAffectationModal(false);
                  setSelectedServiceForModal(null);
                }}
                className="p-1 hover:bg-gray-100 rounded-lg"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-sm text-gray-600">
                {selectedType === "apprenants"
                  ? `Vous allez affecter ${selectedUsers.length} apprenant(s)`
                  : "Vous allez affecter un formateur"}
              </p>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Service cible *
                </label>
                <select
                  value={selectedServiceForModal?._id || ""}
                  onChange={(e) => {
                    const service = services.find(
                      (s) => s._id === e.target.value,
                    );
                    setSelectedServiceForModal(service);
                  }}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
                  required
                >
                  <option value="">-- Sélectionner un service --</option>
                  {services.map((service) => {
                    let disabled = false;
                    if (selectedType === "formateurs-ap") {
                      const hasFormateur = getFormateurForService(service.nom);
                      if (hasFormateur) disabled = true;
                    }
                    return (
                      <option
                        key={service._id}
                        value={service._id}
                        disabled={disabled}
                      >
                        {service.nom}
                        {disabled && " (Déjà un formateur)"}
                      </option>
                    );
                  })}
                </select>
              </div>

              {selectedType === "apprenants" && (
                <p className="text-xs text-blue-600">
                  ℹ️ Un apprenant ne peut être affecté qu'à un seul service.
                </p>
              )}
            </div>

            <div className="p-5 border-t border-gray-200 bg-gray-50 rounded-b-2xl flex gap-3">
              <button
                onClick={() => {
                  setShowAffectationModal(false);
                  setSelectedServiceForModal(null);
                }}
                className="flex-1 py-2.5 bg-white border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                Annuler
              </button>
              <button
                onClick={
                  selectedType === "apprenants"
                    ? handleAffectationMultiple
                    : handleAffectationFormateur
                }
                disabled={loading || !selectedServiceForModal}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed bg-[#FFE082] hover:opacity-80 transition-colors"
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <RefreshCw size={16} className="animate-spin" />
                    Traitement...
                  </div>
                ) : (
                  `Confirmer l'affectation`
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmation pour annulation */}
      {showCancelModal && selectedAffectation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl">
            <div className="p-5 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <AlertCircle size={20} className="text-red-500" />
                Retirer du service
              </h3>
              <button
                onClick={() => setShowCancelModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="p-5">
              <p className="text-gray-700 mb-4">
                Êtes-vous sûr de vouloir retirer{" "}
                <strong>{selectedAffectation.userNom}</strong> du service{" "}
                <strong>{selectedAffectation.serviceNom}</strong> ?
              </p>
              <p className="text-xs text-green-600">
                ✅ Cette personne réapparaîtra dans la liste des disponibles.
              </p>
            </div>

            <div className="p-5 border-t border-gray-200 bg-gray-50 rounded-b-2xl flex gap-3">
              <button
                onClick={() => setShowCancelModal(false)}
                className="flex-1 py-2.5 bg-white border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                Annuler
              </button>
              <button
                onClick={confirmAnnulation}
                disabled={loading}
                className="flex-1 py-2.5 bg-red-600 text-white rounded-xl text-sm font-medium hover:bg-red-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Trash2 size={16} />
                )}
                Oui, retirer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionAffectations;
