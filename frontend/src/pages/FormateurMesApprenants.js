// frontend/src/pages/FormateurMesApprenants.js - Version utilisant la nouvelle route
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
  Search,
  Eye,
  MessageSquare,
  Award,
  AlertCircle,
  Loader2,
  Download,
  FileText,
  Building2,
} from "lucide-react";

const FormateurMesApprenants = () => {
  const navigate = useNavigate();
  const [apprenants, setApprenants] = useState([]);
  const [filteredApprenants, setFilteredApprenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [message, setMessage] = useState(null);
  const [selectedApprenant, setSelectedApprenant] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [userService, setUserService] = useState(null);

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
  const getAuthToken = () => localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("currentUser") || "{}");
  const userId = user?.id || user?._id;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const token = getAuthToken();
      console.log("🔑 Token présent:", !!token);
      console.log("👤 UserId:", userId);

      if (!token) {
        setMessage({
          type: "error",
          text: "Session expirée, veuillez vous reconnecter",
        });
        setLoading(false);
        return;
      }

      // UTILISER LA NOUVELLE ROUTE DÉDIÉE AUX FORMATEURS
      console.log(`📡 Appel API: GET /formateurs/${userId}/apprenants`);
      const response = await axios.get(
        `${API_URL}/formateurs/${userId}/apprenants`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      console.log("📦 Réponse:", response.data);

      if (!response.data.success) {
        setMessage({
          type: "error",
          text:
            response.data.message || "Erreur lors du chargement des données",
        });
        setApprenants([]);
        setFilteredApprenants([]);
        setLoading(false);
        return;
      }

      const apprenantsData = response.data.data || [];
      console.log(`✅ ${apprenantsData.length} apprenants chargés`);

      // Récupérer le service du premier apprenant (ils ont tous le même service)
      if (apprenantsData.length > 0 && apprenantsData[0].serviceNom) {
        setUserService(apprenantsData[0].serviceNom);
      } else {
        // Fallback: récupérer le service via les affectations
        const affectationsResponse = await axios.get(
          `${API_URL}/affectations`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        const formateurAffectation = affectationsResponse.data.data?.find(
          (a) => a.userId === userId && a.userType === "formateurs-ap",
        );
        if (formateurAffectation) {
          setUserService(formateurAffectation.serviceNom);
        }
      }

      setApprenants(apprenantsData);
      setFilteredApprenants(apprenantsData);
    } catch (error) {
      console.error("❌ Erreur complète:", error);
      console.error("Détails réponse:", error.response?.data);

      // Message d'erreur plus clair
      if (error.response?.status === 403) {
        setMessage({
          type: "error",
          text: "Vous n'avez pas les droits nécessaires pour accéder à cette page",
        });
      } else {
        setMessage({
          type: "error",
          text:
            error.response?.data?.message ||
            "Erreur lors du chargement des données",
        });
      }
    } finally {
      setLoading(false);
    }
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
      "Service",
      "Date d'affectation",
    ];
    const rows = filteredApprenants.map((a) => [
      a.nom || "",
      a.prenom || "",
      a.matricule || "",
      a.email || "",
      a.telephone || "",
      a.serviceNom || userService || "",
      a.dateAffectation ? new Date(a.dateAffectation).toLocaleDateString() : "",
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `apprenants_${userService || "service"}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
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
            onClick={() => navigate("/formateur")}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Mes apprenants</h1>
            <p className="text-sm text-gray-500 mt-1">
              {filteredApprenants.length} apprenant(s) dans votre service
            </p>
          </div>
        </div>
      </div>

      <main className="p-6">
        {message && (
          <div
            className={`mb-4 p-3 rounded-lg ${
              message.type === "success"
                ? "bg-green-50 text-green-700 border border-green-200"
                : message.type === "warning"
                  ? "bg-yellow-50 text-yellow-700 border border-yellow-200"
                  : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            <AlertCircle size={16} className="inline mr-2" />
            {message.text}
          </div>
        )}

        {/* Carte du service du formateur */}
        {userService && (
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
                  {apprenants.length} apprenant(s) affecté(s)
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Barre de recherche et actions */}
        {userService && apprenants.length > 0 && (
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
        )}

        {/* Liste des apprenants */}
        {!userService && apprenants.length === 0 && !loading ? (
          <div className="text-center py-12 bg-white rounded-xl">
            <Building2 className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Aucun service affecté</p>
            <p className="text-sm text-gray-400 mt-1">
              Vous n'êtes pas encore affecté à un service.
            </p>
          </div>
        ) : apprenants.length === 0 && !loading ? (
          <div className="text-center py-12 bg-white rounded-xl">
            <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Aucun apprenant dans votre service</p>
            <p className="text-sm text-gray-400 mt-1">
              Les apprenants affectés à votre service apparaîtront ici.
            </p>
          </div>
        ) : filteredApprenants.length === 0 && !loading ? (
          <div className="text-center py-12 bg-white rounded-xl">
            <Search className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Aucun résultat pour "{searchTerm}"</p>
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
                    <Building2 size={14} className="text-gray-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Service</p>
                    <p className="text-sm text-gray-700">
                      {selectedApprenant.serviceNom || userService}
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
