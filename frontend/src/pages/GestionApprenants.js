// frontend/src/pages/centre/GestionApprenants.js
import React, { useState, useEffect } from "react";
import {
  Upload,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle,
  X,
  Users,
  Search,
  RefreshCw,
  Send,
  Trash2,
  Eye,
  ChevronRight,
  Filter,
  Download,
  Mail,
  UserPlus,
} from "lucide-react";
import axios from "axios";
import * as XLSX from "xlsx";

const GestionApprenants = () => {
  const [activeTab, setActiveTab] = useState("import");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);
  const [preview, setPreview] = useState([]);
  const [apprenants, setApprenants] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedApprenants, setSelectedApprenants] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [sending, setSending] = useState(false);

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

  useEffect(() => {
    fetchApprenants();
  }, []);

  const fetchApprenants = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/centre/apprenants`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setApprenants(response.data.data || []);
    } catch (error) {
      console.error("Erreur:", error);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (
      selectedFile &&
      (selectedFile.type ===
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
        selectedFile.type === "application/vnd.ms-excel")
    ) {
      setFile(selectedFile);
      previewFile(selectedFile);
      setError(null);
    } else {
      setError("Veuillez sélectionner un fichier Excel (.xlsx ou .xls)");
    }
  };

  const previewFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(sheet);
      setPreview(jsonData.slice(0, 5));
    };
    reader.readAsArrayBuffer(file);
  };

  const handleImport = async () => {
    if (!file) {
      setError("Veuillez sélectionner un fichier");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}/centre/import-apprenants`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.data.success) {
        setSuccess(
          `✅ ${response.data.count} apprenants importés avec succès !`,
        );
        setFile(null);
        setPreview([]);
        fetchApprenants();
        setTimeout(() => setSuccess(null), 5000);
      } else {
        setError(response.data.message || "Erreur lors de l'import");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'import");
    } finally {
      setLoading(false);
    }
  };

  const handleSendToAdmin = async () => {
    const idsToSend =
      selectedApprenants.length > 0
        ? selectedApprenants
        : apprenants.map((a) => a._id);

    if (idsToSend.length === 0) {
      setError("Aucun apprenant à envoyer");
      return;
    }

    setSending(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}/centre/envoyer-apprenants`,
        { apprenantIds: idsToSend },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.data.success) {
        setSuccess(
          `✅ ${response.data.count} apprenants envoyés à l'administrateur !`,
        );
        setSelectedApprenants([]);
        setSelectAll(false);
        setTimeout(() => setSuccess(null), 5000);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'envoi");
    } finally {
      setSending(false);
    }
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedApprenants([]);
    } else {
      setSelectedApprenants(filteredApprenants.map((a) => a._id));
    }
    setSelectAll(!selectAll);
  };

  const handleSelectApprenant = (id) => {
    if (selectedApprenants.includes(id)) {
      setSelectedApprenants(selectedApprenants.filter((i) => i !== id));
    } else {
      setSelectedApprenants([...selectedApprenants, id]);
    }
  };

  const filteredApprenants = apprenants.filter(
    (a) =>
      a.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.matricule?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Users size={28} className="text-purple-600" />
            Gestion des apprenants
          </h1>
          <p className="text-gray-500 mt-1">
            Importez, gérez et envoyez les listes d'apprenants à
            l'administrateur
          </p>
        </div>

        {/* Messages */}
        {success && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-xl text-green-700 flex items-center gap-2">
            <CheckCircle size={18} /> {success}
          </div>
        )}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-2">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("import")}
            className={`px-6 py-3 text-sm font-medium transition-colors flex items-center gap-2 ${
              activeTab === "import"
                ? "border-b-2 border-purple-500 text-purple-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <Upload size={16} />
            Importer des apprenants
          </button>
          <button
            onClick={() => setActiveTab("liste")}
            className={`px-6 py-3 text-sm font-medium transition-colors flex items-center gap-2 ${
              activeTab === "liste"
                ? "border-b-2 border-purple-500 text-purple-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <Users size={16} />
            Liste des apprenants ({apprenants.length})
          </button>
        </div>

        {/* Tab Import */}
        {activeTab === "import" && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
              <FileSpreadsheet
                size={48}
                className="mx-auto text-gray-400 mb-4"
              />
              <p className="text-gray-600 mb-2">
                Glissez-déposez votre fichier Excel ici
              </p>
              <p className="text-sm text-gray-400 mb-4">ou</p>
              <label className="cursor-pointer">
                <span className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                  Choisir un fichier
                </span>
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              {file && (
                <p className="mt-4 text-sm text-green-600">
                  Fichier sélectionné : {file.name}
                </p>
              )}
            </div>

            {preview.length > 0 && (
              <div className="mt-6">
                <h3 className="font-semibold text-gray-800 mb-3">
                  Aperçu des données
                </h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full bg-gray-50 rounded-lg">
                    <thead>
                      <tr className="bg-gray-100">
                        {Object.keys(preview[0] || {}).map((key) => (
                          <th
                            key={key}
                            className="px-4 py-2 text-left text-xs font-medium text-gray-600"
                          >
                            {key}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {preview.map((row, idx) => (
                        <tr key={idx} className="border-t border-gray-200">
                          {Object.values(row).map((val, i) => (
                            <td
                              key={i}
                              className="px-4 py-2 text-sm text-gray-700"
                            >
                              {String(val)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  Aperçu des 5 premières lignes seulement
                </p>
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => {
                  setFile(null);
                  setPreview([]);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                onClick={handleImport}
                disabled={!file || loading}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center gap-2"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                ) : (
                  <Upload size={16} />
                )}
                Importer
              </button>
            </div>
          </div>
        )}

        {/* Tab Liste des apprenants */}
        {activeTab === "liste" && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            {/* Actions bar */}
            <div className="flex flex-wrap gap-4 mb-6">
              <div className="flex-1 relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Rechercher par nom, prénom, email ou matricule..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <button
                onClick={fetchApprenants}
                className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <RefreshCw size={18} />
              </button>
            </div>

            {/* Selection actions */}
            <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-200">
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectAll}
                    onChange={handleSelectAll}
                    className="w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                  />
                  <span className="text-sm text-gray-600">
                    Tout sélectionner
                  </span>
                </label>
                <span className="text-sm text-gray-500">
                  {selectedApprenants.length} sélectionné(s)
                </span>
              </div>
              <button
                onClick={handleSendToAdmin}
                disabled={
                  (selectedApprenants.length === 0 &&
                    apprenants.length === 0) ||
                  sending
                }
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
              >
                {sending ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                ) : (
                  <Send size={16} />
                )}
                Envoyer à l'admin
              </button>
            </div>

            {/* Tableau des apprenants */}
            {filteredApprenants.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Users size={48} className="mx-auto text-gray-300 mb-3" />
                Aucun apprenant trouvé
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="w-10 px-4 py-3"></th>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">
                        Matricule
                      </th>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">
                        Nom complet
                      </th>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">
                        Email
                      </th>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">
                        Téléphone
                      </th>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">
                        Statut
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApprenants.map((apprenant) => (
                      <tr
                        key={apprenant._id}
                        className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedApprenants.includes(apprenant._id)}
                            onChange={() =>
                              handleSelectApprenant(apprenant._id)
                            }
                            className="w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                          />
                        </td>
                        <td className="px-4 py-3 text-sm font-mono text-gray-600">
                          {apprenant.matricule}
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-medium text-gray-800">
                            {apprenant.prenom} {apprenant.nom}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {apprenant.email}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {apprenant.telephone || "-"}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              apprenant.isActive
                                ? "bg-green-100 text-green-700"
                                : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {apprenant.isActive ? "Actif" : "En attente"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Footer */}
            <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center">
              <p className="text-sm text-gray-500">
                Total: {filteredApprenants.length} apprenant(s)
              </p>
              {selectedApprenants.length > 0 && (
                <button
                  onClick={handleSendToAdmin}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
                >
                  <Send size={16} />
                  Envoyer {selectedApprenants.length} apprenant(s) à l'admin
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GestionApprenants;
