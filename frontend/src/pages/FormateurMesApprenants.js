// frontend/src/pages/FormateurMesApprenants.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ChevronLeft,
  Users,
  UserCheck,
  Mail,
  Phone,
  Calendar,
  Clock,
  Search,
  Eye,
  MessageSquare,
  Award,
  CheckCircle,
  Clock as ClockIcon,
  AlertCircle,
  Loader2,
  Target,
  ArrowRight,
  Download,
  FileText,
} from "lucide-react";

const FormateurMesApprenants = () => {
  const navigate = useNavigate();
  const [formations, setFormations] = useState([]);
  const [selectedFormation, setSelectedFormation] = useState(null);
  const [apprenants, setApprenants] = useState([]);
  const [filteredApprenants, setFilteredApprenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [message, setMessage] = useState(null);
  const [selectedApprenant, setSelectedApprenant] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
  const getAuthToken = () => localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("currentUser") || "{}");
  const userId = user?.id || user?._id;

  useEffect(() => {
    loadMesFormations();
  }, []);

  // Récupérer les formations affectées au formateur
  const loadMesFormations = async () => {
    setLoading(true);
    try {
      const token = getAuthToken();

      // 1. Récupérer toutes les affectations
      const affectationsResponse = await axios.get(`${API_URL}/affectations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (affectationsResponse.data.success) {
        const allAffectations = affectationsResponse.data.data;

        // ✅ Filtrer UNIQUEMENT par userId (comme dans MesFormations.js)
        // Ne pas filtrer par userType ici
        const formateurAffectations = allAffectations.filter(
          (a) => a.userId === userId,
        );

        console.log(
          "📊 Affectations du formateur:",
          formateurAffectations.length,
        );

        if (formateurAffectations.length === 0) {
          setFormations([]);
          setLoading(false);
          return;
        }

        // 2. Récupérer les détails des formations
        const formationIds = formateurAffectations.map((a) => a.formationId);
        const formationsPromises = formationIds.map(async (id) => {
          const response = await axios.get(`${API_URL}/formations/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          return response.data.success ? response.data.data : null;
        });

        const formationsData = await Promise.all(formationsPromises);
        const validFormations = formationsData.filter((f) => f !== null);
        setFormations(validFormations);
      }
    } catch (error) {
      console.error("Erreur chargement formations:", error);
    } finally {
      setLoading(false);
    }
  };

  // Récupérer les apprenants pour une formation sélectionnée
  const loadApprenantsForFormation = async (formation) => {
    setLoading(true);
    setSelectedFormation(formation);
    try {
      const token = getAuthToken();

      // 1. Récupérer toutes les affectations
      const affectationsResponse = await axios.get(`${API_URL}/affectations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (affectationsResponse.data.success) {
        // Filtrer les affectations de cette formation
        const formationAffectations = affectationsResponse.data.data.filter(
          (a) => a.formationId === formation._id,
        );

        console.log(
          "📊 Affectations pour cette formation:",
          formationAffectations.length,
        );

        if (formationAffectations.length === 0) {
          setApprenants([]);
          setFilteredApprenants([]);
          setLoading(false);
          return;
        }

        // 2. Récupérer les détails des utilisateurs et vérifier leur rôle
        const apprenantsPromises = formationAffectations.map(
          async (affectation) => {
            try {
              const response = await axios.get(
                `${API_URL}/users/${affectation.userId}`,
                {
                  headers: { Authorization: `Bearer ${token}` },
                },
              );
              if (response.data.success) {
                const user = response.data.data;
                // ✅ Vérifier que l'utilisateur a le rôle "apprenant"
                if (user.role === "apprenant") {
                  console.log(
                    `✅ Apprenant trouvé: ${user.nom} ${user.prenom}`,
                  );
                  return {
                    ...user,
                    affectationId: affectation._id,
                    dateAffectation: affectation.dateAffectation,
                    statut: affectation.statut,
                  };
                } else {
                  console.log(
                    `❌ Utilisateur ${user.nom} a le rôle "${user.role}", ignoré`,
                  );
                }
              }
              return null;
            } catch (error) {
              console.error("Erreur chargement utilisateur:", error);
              return null;
            }
          },
        );

        const apprenantsData = await Promise.all(apprenantsPromises);
        const validApprenants = apprenantsData.filter((a) => a !== null);
        setApprenants(validApprenants);
        setFilteredApprenants(validApprenants);

        console.log("📊 Apprenants valides finaux:", validApprenants.length);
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

  const handleBackToFormations = () => {
    setSelectedFormation(null);
    setApprenants([]);
    setFilteredApprenants([]);
  };

  // Filtrer les apprenants par recherche
  useEffect(() => {
    if (searchTerm) {
      const filtered = apprenants.filter(
        (a) =>
          a.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          a.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          a.matricule?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          a.email?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
      setFilteredApprenants(filtered);
    } else {
      setFilteredApprenants(apprenants);
    }
  }, [searchTerm, apprenants]);

  // Exporter la liste des apprenants en CSV
  const exportToCSV = () => {
    const headers = [
      "Nom",
      "Prénom",
      "Matricule",
      "Email",
      "Téléphone",
      "Date d'affectation",
      "Statut",
    ];
    const rows = filteredApprenants.map((a) => [
      a.nom || "",
      a.prenom || "",
      a.matricule || "",
      a.email || "",
      a.telephone || "",
      a.dateAffectation ? new Date(a.dateAffectation).toLocaleDateString() : "",
      a.statut === "active" ? "Actif" : "Inactif",
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `apprenants_${selectedFormation?.titre}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading && formations.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              if (selectedFormation) {
                handleBackToFormations();
              } else {
                navigate("/formateur");
              }
            }}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-800">
              {selectedFormation
                ? `Apprenants - ${selectedFormation.titre}`
                : "Mes apprenants"}
            </h1>
            {selectedFormation && (
              <p className="text-sm text-gray-500 mt-1">
                {filteredApprenants.length} apprenant(s) inscrit(s) dans cette
                formation
              </p>
            )}
          </div>
        </div>
      </div>

      <main className="p-6">
        {message && (
          <div
            className={`mb-4 p-3 rounded-lg ${
              message.type === "success"
                ? "bg-green-50 text-green-700 border border-green-200"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* NIVEAU 1: Liste des formations du formateur */}
        {!selectedFormation && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {formations.map((formation) => (
              <div
                key={formation._id}
                onClick={() => loadApprenantsForFormation(formation)}
                className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow cursor-pointer group"
              >
                <div className="flex justify-between items-start mb-3">
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-medium">
                    {formation.domaine}
                  </span>
                  <ArrowRight
                    size={16}
                    className="text-gray-300 group-hover:text-blue-500 transition-colors"
                  />
                </div>
                <h3 className="font-bold text-gray-800 text-lg mb-2">
                  {formation.titre}
                </h3>
                <p className="text-gray-500 text-sm mb-3 line-clamp-2">
                  {formation.description}
                </p>
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <span className="flex items-center gap-1">
                    <Users size={12} /> Voir les apprenants
                  </span>
                </div>
              </div>
            ))}

            {formations.length === 0 && (
              <div className="col-span-full text-center py-12 bg-white rounded-xl">
                <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Aucune formation affectée</p>
                <p className="text-sm text-gray-400 mt-1">
                  Les formations qui vous seront affectées apparaîtront ici
                </p>
              </div>
            )}
          </div>
        )}

        {/* NIVEAU 2: Liste des apprenants de la formation sélectionnée */}
        {selectedFormation && (
          <>
            <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    {selectedFormation.titre}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {selectedFormation.description}
                  </p>
                </div>
                <button
                  onClick={handleBackToFormations}
                  className="px-3 py-1.5 text-gray-600 hover:bg-gray-100 rounded-lg text-sm"
                >
                  Changer de formation
                </button>
              </div>
            </div>

            {/* Barre de recherche et actions */}
            <div className="mb-4 flex flex-wrap justify-between items-center gap-3">
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={16}
                />
                <input
                  type="text"
                  placeholder="Rechercher un apprenant..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-64"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={exportToCSV}
                  disabled={filteredApprenants.length === 0}
                  className="px-3 py-2 bg-green-600 text-white rounded-lg text-sm flex items-center gap-2 hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  <Download size={14} />
                  Exporter CSV
                </button>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto" />
                <p className="text-gray-500 mt-2">
                  Chargement des apprenants...
                </p>
              </div>
            ) : filteredApprenants.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl">
                <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">
                  Aucun apprenant inscrit dans cette formation
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Apprenant
                      </th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Matricule
                      </th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Contact
                      </th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date d'affectation
                      </th>
                      <th className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredApprenants.map((apprenant) => (
                      <tr
                        key={apprenant._id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                              <UserCheck size={14} className="text-blue-600" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-800">
                                {apprenant.prenom} {apprenant.nom}
                              </p>
                              <p className="text-xs text-gray-400">
                                ID: {apprenant._id?.slice(-8)}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-gray-600">
                            {apprenant.matricule || "-"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="space-y-1">
                            <p className="text-sm text-gray-600 flex items-center gap-1">
                              <Mail size={12} /> {apprenant.email || "-"}
                            </p>
                            <p className="text-sm text-gray-500 flex items-center gap-1">
                              <Phone size={12} /> {apprenant.telephone || "-"}
                            </p>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm text-gray-600">
                            {apprenant.dateAffectation
                              ? new Date(
                                  apprenant.dateAffectation,
                                ).toLocaleDateString()
                              : "-"}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => {
                              setSelectedApprenant(apprenant);
                              setShowDetailsModal(true);
                            }}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Voir détails"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors ml-1"
                            title="Contacter"
                          >
                            <MessageSquare size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>

      {/* Modal Détails Apprenant */}
      {showDetailsModal && selectedApprenant && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <UserCheck size={20} className="text-blue-600" />
                Détails de l'apprenant
              </h3>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg"
              >
                <ChevronLeft size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="text-center">
                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <UserCheck size={32} className="text-blue-600" />
                </div>
                <h4 className="text-xl font-bold text-gray-800">
                  {selectedApprenant.prenom} {selectedApprenant.nom}
                </h4>
                <p className="text-sm text-gray-500">
                  {selectedApprenant.role || "Apprenant"}
                </p>
              </div>

              <div className="border-t border-gray-100 pt-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                    <Mail size={14} className="text-gray-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Email</p>
                    <p className="text-sm text-gray-700">
                      {selectedApprenant.email || "-"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                    <Phone size={14} className="text-gray-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Téléphone</p>
                    <p className="text-sm text-gray-700">
                      {selectedApprenant.telephone || "-"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                    <FileText size={14} className="text-gray-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Matricule</p>
                    <p className="text-sm text-gray-700">
                      {selectedApprenant.matricule || "-"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                    <Calendar size={14} className="text-gray-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Date d'affectation</p>
                    <p className="text-sm text-gray-700">
                      {selectedApprenant.dateAffectation
                        ? new Date(
                            selectedApprenant.dateAffectation,
                          ).toLocaleDateString()
                        : "-"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                    <Award size={14} className="text-gray-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Statut</p>
                    <p className="text-sm text-gray-700">
                      {selectedApprenant.statut === "active"
                        ? "Actif"
                        : "Inactif"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-gray-200 bg-gray-50 rounded-b-2xl flex gap-3">
              <button
                onClick={() => setShowDetailsModal(false)}
                className="flex-1 py-2.5 bg-white border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                Fermer
              </button>
              <button className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
                <MessageSquare size={16} />
                Contacter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FormateurMesApprenants;
