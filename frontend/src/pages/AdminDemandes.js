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

    try {
      const token = localStorage.getItem("token");
      const apprenantsData = await Promise.all(
        demande.apprenantsIds.map(async (id) => {
          const response = await axios.get(
            `${API_URL}/admin/apprenant-details/${id}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          return response.data.data;
        }),
      );
      setApprenantsDetails(apprenantsData);
    } catch (error) {
      console.error("Erreur chargement détails:", error);
      setApprenantsDetails(demande.apprenantsData || []);
    }
  };

  const handleDownloadExcel = (demande) => {
    // Créer un tableau avec les données des apprenants
    const data = (demande.apprenantsData || demande.apprenants || []).map(
      (apprenant) => ({
        Matricule: apprenant.matricule,
        Nom: apprenant.nom,
        Prénom: apprenant.prenom,
        Email: apprenant.email,
        Téléphone: apprenant.telephone || "",
        "Date d'envoi": new Date(demande.createdAt).toLocaleDateString(),
        Statut: demande.statut === "traite" ? "Validé" : "En attente",
      }),
    );

    if (data.length === 0) {
      alert("Aucune donnée à exporter");
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Apprenants");

    // Ajuster la largeur des colonnes
    const colWidths = [
      { wch: 15 }, // Matricule
      { wch: 20 }, // Nom
      { wch: 20 }, // Prénom
      { wch: 30 }, // Email
      { wch: 15 }, // Téléphone
      { wch: 15 }, // Date d'envoi
      { wch: 12 }, // Statut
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
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Inbox size={28} className="text-purple-600" />
            Demandes des centres de formation
          </h1>
          <p className="text-gray-500 mt-1">
            Consultez et téléchargez les listes d'apprenants envoyées par les
            centres
          </p>
        </div>

        {/* Search */}
        <div className="mb-6">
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
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Liste des demandes */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-center">
            {error}
          </div>
        ) : filteredDemandes.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <Inbox size={48} className="mx-auto text-gray-300 mb-3" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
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
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="p-5">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                          <Users size={18} className="text-purple-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-800">
                            {demande.centreNom || "Centre de formation"}
                          </h3>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs text-gray-500 flex items-center gap-1">
                              <Calendar size={10} />
                              {new Date(demande.createdAt).toLocaleDateString()}
                            </span>
                            <span className="text-xs text-gray-500">
                              📚 {demande.apprenantsCount} apprenants
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatutBadge(demande.statut)}
                    </div>
                  </div>

                  <div className="flex gap-3 pt-3 border-t border-gray-100">
                    <button
                      onClick={() => handleViewDetails(demande)}
                      className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
                    >
                      <Eye size={16} />
                      Voir les apprenants
                    </button>
                    <button
                      onClick={() => handleDownloadExcel(demande)}
                      className="flex-1 py-2 bg-green-600 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2 hover:bg-green-700 transition-colors"
                    >
                      <Download size={16} />
                      Télécharger Excel
                    </button>
                    {demande.statut === "en_attente" && (
                      <button
                        onClick={() => handleValidateDemande(demande._id)}
                        className="flex-1 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2 hover:bg-purple-700 transition-colors"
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
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-xl max-h-[80vh] flex flex-col">
            <div className="p-5 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <Users size={20} className="text-purple-600" />
                Apprenants - {selectedDemande.centreNom}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <div className="mb-4 flex justify-between items-center">
                <p className="text-sm text-gray-500">
                  Total: {apprenantsDetails.length} apprenant(s)
                </p>
                <button
                  onClick={() => handleDownloadExcel(selectedDemande)}
                  className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm flex items-center gap-2 hover:bg-green-700"
                >
                  <Download size={14} />
                  Télécharger Excel
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">
                        Matricule
                      </th>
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
                        Téléphone
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {apprenantsDetails.map((apprenant, idx) => (
                      <tr
                        key={idx}
                        className="border-t border-gray-100 hover:bg-gray-50"
                      >
                        <td className="px-4 py-3 text-sm font-mono text-gray-600">
                          {apprenant.matricule}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-800">
                          {apprenant.nom}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-800">
                          {apprenant.prenom}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {apprenant.email}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {apprenant.telephone || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-5 border-t border-gray-200 bg-gray-50 rounded-b-2xl flex justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="px-5 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors"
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
