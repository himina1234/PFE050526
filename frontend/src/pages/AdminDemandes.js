// frontend/src/pages/AdminDemandes.js
import React, { useState, useEffect } from "react";
import {
  Inbox,
  Download,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  Users,
  Calendar,
  FileSpreadsheet,
  ChevronRight,
  Search,
  Filter,
  X,
} from "lucide-react";
import axios from "axios";
import * as XLSX from "xlsx";

const AdminDemandes = () => {
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDemande, setSelectedDemande] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [apprenantsDetails, setApprenantsDetails] = useState([]);

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

  useEffect(() => {
    fetchDemandes();
  }, []);

  const fetchDemandes = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/admin/demandes-envoi`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDemandes(response.data.data || []);
    } catch (error) {
      console.error("Erreur:", error);
      setError("Erreur lors du chargement des demandes");
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (demande) => {
    setSelectedDemande(demande);
    setShowModal(true);

    // Si la demande a déjà des apprenantsData (envoyés par fichier)
    if (demande.apprenantsData && demande.apprenantsData.length > 0) {
      setApprenantsDetails(demande.apprenantsData);
      return;
    }

    // Si la demande a des apprenants (via IDs)
    if (demande.apprenants && demande.apprenants.length > 0) {
      setApprenantsDetails(demande.apprenants);
      return;
    }

    // Sinon, récupérer depuis les IDs
    try {
      const token = localStorage.getItem("token");
      const apprenantsData = await Promise.all(
        (demande.apprenantsIds || []).map(async (id) => {
          try {
            const response = await axios.get(
              `${API_URL}/admin/apprenant-details/${id}`,
              {
                headers: { Authorization: `Bearer ${token}` },
              },
            );
            return response.data.data;
          } catch (err) {
            console.error(`Erreur chargement apprenant ${id}:`, err);
            return null;
          }
        }),
      );
      setApprenantsDetails(apprenantsData.filter((a) => a !== null));
    } catch (error) {
      console.error("Erreur chargement détails:", error);
      setApprenantsDetails([]);
    }
  };

  const handleDownloadExcel = (demande) => {
    // Récupérer les données des apprenants
    let apprenantsList = [];

    if (
      selectedDemande &&
      (selectedDemande.apprenantsData || selectedDemande.apprenants)
    ) {
      apprenantsList =
        selectedDemande.apprenantsData || selectedDemande.apprenants || [];
    } else if (demande.apprenantsData && demande.apprenantsData.length > 0) {
      apprenantsList = demande.apprenantsData;
    } else if (demande.apprenants && demande.apprenants.length > 0) {
      apprenantsList = demande.apprenants;
    }

    // Format des colonnes exactement comme envoyé par le centre
    const data = apprenantsList.map((apprenant) => ({
      Nom: apprenant.nom || apprenant.Nom || "-",
      Prénom: apprenant.prenom || apprenant.Prénom || "-",
      Email: apprenant.email || apprenant.Email || "-",
      Rôle: "Apprenant",
      Téléphone: apprenant.telephone || apprenant.Téléphone || "-",
    }));

    if (data.length === 0 || (data.length === 1 && data[0].Nom === "-")) {
      alert("Aucune donnée à exporter");
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Apprenants");

    // Ajuster la largeur des colonnes
    const colWidths = [
      { wch: 20 }, // Nom
      { wch: 20 }, // Prénom
      { wch: 30 }, // Email
      { wch: 15 }, // Rôle
      { wch: 15 }, // Téléphone
    ];
    worksheet["!cols"] = colWidths;

    XLSX.writeFile(
      workbook,
      `apprenants_${demande.centreNom}_${Date.now()}.xlsx`,
    );
  };

  const handleValidateDemande = async (demandeId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}/admin/valider-demande/${demandeId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.data.success) {
        fetchDemandes();
        alert("Demande validée avec succès !");
      }
    } catch (error) {
      console.error("Erreur:", error);
      alert("Erreur lors de la validation");
    }
  };

  const getStatutBadge = (statut) => {
    switch (statut) {
      case "en_attente":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
            <AlertCircle size={12} /> En attente
          </span>
        );
      case "traite":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
            <CheckCircle size={12} /> Traité
          </span>
        );
      case "refuse":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
            <XCircle size={12} /> Refusé
          </span>
        );
      default:
        return null;
    }
  };

  const filteredDemandes = demandes.filter(
    (d) =>
      d.centreNom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.statut?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <div className="relative z-10 p-6 lg:p-8 space-y-8">
        {/* Animated Background */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000"></div>
        </div>

        {/* Titre simple */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-800 flex items-center gap-2">
              <Inbox size={28} className="text-[#FFC107]" />
              Demandes des centres de formation
            </h1>
            <p className="text-gray-500 mt-1">
              Consultez et téléchargez les listes d'apprenants envoyées par les
              centres
            </p>
          </div>

          <button
            onClick={fetchDemandes}
            className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl hover:bg-gray-50 transition-all border border-gray-200 text-gray-700 shadow-sm"
          >
            <RefreshCw size={16} />
            Actualiser
          </button>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="relative max-w-md">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Rechercher par centre ou statut..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#FFC107] focus:border-transparent transition-all"
            />
          </div>
        </div>

        {/* Liste des demandes */}
        {loading ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FFC107] mx-auto"></div>
            <p className="text-gray-500 mt-4">Chargement des demandes...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-red-700 text-center">
            {error}
          </div>
        ) : filteredDemandes.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <Inbox size={64} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              Aucune demande
            </h3>
            <p className="text-gray-500">
              Aucune demande d'envoi d'apprenants n'a été reçue pour le moment.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredDemandes.map((demande) => (
              <div
                key={demande._id}
                className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300"
              >
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-12 bg-[#FFFBEB] rounded-xl flex items-center justify-center border border-[#FFE082]">
                          <Users size={20} className="text-[#FFC107]" />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg text-gray-800">
                            {demande.centreNom || "Centre de formation"}
                          </h3>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs text-gray-500 flex items-center gap-1">
                              <Calendar size={12} />
                              {new Date(demande.createdAt).toLocaleDateString()}
                            </span>
                            <span className="text-xs text-gray-500 flex items-center gap-1">
                              <Users size={12} />
                              {demande.apprenantsCount} apprenants
                            </span>
                            {demande.fichierNom && (
                              <span className="text-xs text-purple-500 flex items-center gap-1">
                                <FileSpreadsheet size={10} />
                                {demande.fichierNom}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatutBadge(demande.statut)}
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4 border-t border-gray-100">
                    <button
                      onClick={() => handleViewDetails(demande)}
                      className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
                    >
                      <Eye size={16} />
                      Voir les apprenants
                    </button>
                    <button
                      onClick={() => handleDownloadExcel(demande)}
                      className="flex-1 py-2.5 bg-green-600 text-white rounded-xl text-sm font-medium flex items-center justify-center gap-2 hover:bg-green-700 transition-colors"
                    >
                      <Download size={16} />
                      Télécharger Excel
                    </button>
                    {demande.statut === "en_attente" && (
                      <button
                        onClick={() => handleValidateDemande(demande._id)}
                        className="flex-1 py-2.5 bg-[#FFC107] text-gray-900 rounded-xl text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#FFE082] transition-colors"
                      >
                        <CheckCircle size={16} />
                        Valider
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal détails apprenants */}
      {showModal && selectedDemande && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-5xl rounded-2xl shadow-xl max-h-[85vh] flex flex-col">
            <div
              className="p-5 border-b border-gray-200 flex justify-between items-center rounded-t-2xl"
              style={{ backgroundColor: "#FFFBEB" }}
            >
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <Users size={20} className="text-[#FFC107]" />
                Apprenants - {selectedDemande.centreNom}
                {selectedDemande.fichierNom && (
                  <span className="text-xs text-purple-500 ml-2">
                    ({selectedDemande.fichierNom})
                  </span>
                )}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-[#FFE082]/30 rounded-xl transition-colors"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="mb-4 flex justify-between items-center">
                <p className="text-sm text-gray-500">
                  Total: {apprenantsDetails.length} apprenant(s)
                </p>
                <button
                  onClick={() => handleDownloadExcel(selectedDemande)}
                  className="px-4 py-2 bg-[#FFC107] text-gray-900 rounded-xl text-sm flex items-center gap-2 hover:bg-[#FFE082] transition-colors font-medium"
                >
                  <Download size={14} />
                  Télécharger Excel
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 rounded-xl">
                    <tr>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">
                        Nom
                      </th>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">
                        Prénom
                      </th>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">
                        Email
                      </th>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">
                        Rôle
                      </th>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">
                        Téléphone
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {apprenantsDetails.length === 0 ? (
                      <tr>
                        <td
                          colSpan="5"
                          className="text-center py-8 text-gray-400"
                        >
                          Aucune donnée disponible
                        </td>
                      </tr>
                    ) : (
                      apprenantsDetails.map((apprenant, idx) => (
                        <tr
                          key={idx}
                          className="border-t border-gray-100 hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-4 py-3 text-sm text-gray-800">
                            {apprenant.nom || apprenant.Nom || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-800">
                            {apprenant.prenom || apprenant.Prénom || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {apprenant.email || apprenant.Email || "-"}
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-emerald-100 text-emerald-700">
                              <Users size={12} />
                              Apprenant
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {apprenant.telephone || apprenant.Téléphone || "-"}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-5 border-t border-gray-200 bg-gray-50 rounded-b-2xl flex justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="px-6 py-2.5 bg-[#FFC107] text-gray-900 rounded-xl hover:bg-[#FFE082] transition-colors font-medium"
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

export default AdminDemandes;
