// frontend/src/pages/GestionApprenants.js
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
  Eye,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Trash2,
} from "lucide-react";
import axios from "axios";
import * as XLSX from "xlsx";
import { useNavigate } from "react-router-dom";
import CentreNavigation from "../components/Layout/CentreNavigation";

const GestionApprenants = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);
  const [preview, setPreview] = useState([]);
  const [apprenants, setApprenants] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showImportModal, setShowImportModal] = useState(false);
  const [showFileList, setShowFileList] = useState(true);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [selectedFileForView, setSelectedFileForView] = useState(null);
  const [fileContent, setFileContent] = useState([]);

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

  useEffect(() => {
    fetchApprenants();
    loadUploadedFiles();
  }, []);

  const fetchApprenants = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/centre/apprenants`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = response.data.data || [];
      console.log(
        "📊 Apprenants reçus:",
        data.map((a) => ({
          nom: a.nom,
          prenom: a.prenom,
          statut: a.statut,
          envoyeAdmin: a.envoyeAdmin,
          valideAdmin: a.valideAdmin,
        })),
      );
      setApprenants(data);
    } catch (error) {
      console.error("Erreur:", error);
    }
  };

  const loadUploadedFiles = () => {
    const savedFiles = localStorage.getItem("centre_uploaded_files");
    if (savedFiles) {
      setUploadedFiles(JSON.parse(savedFiles));
    }
  };

  const saveUploadedFile = (fileName, data) => {
    const newFile = {
      id: Date.now(),
      name: fileName,
      date: new Date().toISOString(),
      data: data,
      apprenantsCount: data.length,
      sent: false,
    };
    const updatedFiles = [newFile, ...uploadedFiles];
    setUploadedFiles(updatedFiles);
    localStorage.setItem("centre_uploaded_files", JSON.stringify(updatedFiles));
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
      setPreview(jsonData);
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
        saveUploadedFile(file.name, preview);
        setSuccess(
          `✅ ${response.data.count} apprenants importés avec succès !`,
        );
        setFile(null);
        setPreview([]);
        setShowImportModal(false);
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

  const handleSendFileToAdmin = async (fileData) => {
    setSending(true);
    setError(null);

    try {
      const token = localStorage.getItem("token");
      const currentUser = JSON.parse(
        localStorage.getItem("currentUser") || "{}",
      );

      const apprenantsData = fileData.data.map((row) => ({
        nom: row.Nom || row.nom || "",
        prenom: row.Prénom || row.prenom || "",
        email: row.Email || row.email || "",
        telephone: row.Téléphone || row.telephone || "",
      }));

      const response = await axios.post(
        `${API_URL}/centre/envoyer-fichier-admin`,
        {
          fichierNom: fileData.name,
          apprenants: apprenantsData,
          centreNom: currentUser.nomEtablissement || "Centre",
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.data.success) {
        const updatedFiles = uploadedFiles.map((f) =>
          f.id === fileData.id
            ? { ...f, sent: true, sentDate: new Date().toISOString() }
            : f,
        );
        setUploadedFiles(updatedFiles);
        localStorage.setItem(
          "centre_uploaded_files",
          JSON.stringify(updatedFiles),
        );

        setSuccess(
          `✅ ${response.data.count} apprenants du fichier "${fileData.name}" envoyés à l'administrateur !`,
        );

        fetchApprenants();
        setTimeout(() => setSuccess(null), 5000);
      }
    } catch (err) {
      console.error("Erreur envoi:", err);
      setError(
        err.response?.data?.message || "Erreur lors de l'envoi du fichier",
      );
    } finally {
      setSending(false);
    }
  };

  const handleDeleteFile = (fileId) => {
    const updatedFiles = uploadedFiles.filter((f) => f.id !== fileId);
    setUploadedFiles(updatedFiles);
    localStorage.setItem("centre_uploaded_files", JSON.stringify(updatedFiles));
    if (selectedFileForView?.id === fileId) {
      setSelectedFileForView(null);
      setFileContent([]);
    }
    setSuccess("Fichier supprimé avec succès");
    setTimeout(() => setSuccess(null), 3000);
  };

  const handleViewFile = (file) => {
    setSelectedFileForView(file);
    setFileContent(file.data);
    setShowFileList(false);
  };

  const filteredApprenants = apprenants.filter(
    (a) =>
      a.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.matricule?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  // Fonction pour obtenir le badge de statut
  const getStatutBadge = (apprenant) => {
    if (apprenant.valideAdmin === true || apprenant.statut === "valide") {
      return { text: "✓ Validé", className: "bg-green-100 text-green-700" };
    }
    if (apprenant.envoyeAdmin === true || apprenant.statut === "envoye") {
      return { text: "✓ Envoyé", className: "bg-blue-100 text-blue-700" };
    }
    return { text: "⏳ Enregistré", className: "bg-amber-100 text-amber-700" };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50">
      <CentreNavigation />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* En-tête */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/centre-dashboard")}
              className="p-2 hover:bg-purple-100 rounded-lg transition-colors"
            >
              <ArrowLeft size={20} className="text-purple-500" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                Gestion des apprenants
                <Users size={24} className="text-purple-500" />
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Importez des fichiers Excel, consultez l'historique et envoyez à
                l'administrateur
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowImportModal(true)}
            className="px-5 py-2.5 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg transition-all flex items-center gap-2"
          >
            <Upload size={18} />
            Importer un fichier
          </button>
        </div>

        {/* Messages */}
        {success && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 flex items-center gap-2">
            <CheckCircle size={18} /> {success}
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-2">
            <AlertCircle size={18} /> {error}
            <button onClick={() => setError(null)} className="ml-auto">
              <X size={16} />
            </button>
          </div>
        )}

        {/* Section des fichiers importés */}
        <div className="mb-8">
          <button
            onClick={() => setShowFileList(!showFileList)}
            className="flex items-center gap-2 text-purple-600 font-medium mb-3 hover:text-purple-700 transition-colors"
          >
            {showFileList ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            Mes fichiers importés ({uploadedFiles.length})
          </button>

          {showFileList && (
            <div className="bg-white rounded-2xl shadow-sm border border-purple-100 overflow-hidden">
              {uploadedFiles.length === 0 ? (
                <div className="p-8 text-center">
                  <FileSpreadsheet
                    size={48}
                    className="mx-auto text-purple-200 mb-3"
                  />
                  <p className="text-gray-400">Aucun fichier importé</p>
                  <button
                    onClick={() => setShowImportModal(true)}
                    className="mt-3 text-purple-500 hover:underline"
                  >
                    Importer votre premier fichier
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-purple-50">
                  {uploadedFiles.map((fileItem) => (
                    <div
                      key={fileItem.id}
                      className="p-4 hover:bg-purple-50 transition-colors"
                    >
                      <div className="flex items-center justify-between flex-wrap gap-3">
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                            <FileSpreadsheet
                              size={18}
                              className="text-purple-600"
                            />
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">
                              {fileItem.name}
                            </p>
                            <p className="text-xs text-gray-400">
                              {new Date(fileItem.date).toLocaleDateString()} •{" "}
                              {fileItem.apprenantsCount} apprenants
                              {fileItem.sent && (
                                <span className="ml-2 text-emerald-600">
                                  ✓ Envoyé
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleViewFile(fileItem)}
                            className="px-3 py-1.5 text-sm text-purple-600 hover:bg-purple-100 rounded-lg transition-colors flex items-center gap-1"
                          >
                            <Eye size={14} />
                            Voir
                          </button>
                          {!fileItem.sent && (
                            <button
                              onClick={() => handleSendFileToAdmin(fileItem)}
                              disabled={sending}
                              className="px-3 py-1.5 text-sm bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors flex items-center gap-1 disabled:opacity-50"
                            >
                              <Send size={14} />
                              Envoyer
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteFile(fileItem.id)}
                            className="px-3 py-1.5 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1"
                          >
                            <Trash2 size={14} />
                            Supprimer
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Liste des apprenants existants */}
        <div className="bg-white rounded-2xl shadow-sm border border-purple-100">
          <div className="p-5 border-b border-purple-100 bg-gradient-to-r from-purple-50/30 to-white">
            <div className="flex flex-wrap justify-between items-center gap-4">
              <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                <Users size={18} className="text-purple-500" />
                Tous les apprenants
                <span className="text-sm text-gray-400 ml-2">
                  ({filteredApprenants.length})
                </span>
              </h2>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-400"
                  />
                  <input
                    type="text"
                    placeholder="Rechercher..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 pr-4 py-1.5 text-sm border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-purple-400 w-64"
                  />
                </div>
                <button
                  onClick={fetchApprenants}
                  className="p-2 bg-purple-100 rounded-lg hover:bg-purple-200 transition-colors"
                  title="Actualiser la liste"
                >
                  <RefreshCw size={16} className="text-purple-600" />
                </button>
              </div>
            </div>
          </div>

          <div className="p-5">
            {filteredApprenants.length === 0 ? (
              <div className="text-center py-8">
                <Users size={48} className="mx-auto text-purple-200 mb-3" />
                <p className="text-gray-400">Aucun apprenant trouvé</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-purple-50 rounded-lg">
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
                    {filteredApprenants.slice(0, 10).map((apprenant) => {
                      const statut = getStatutBadge(apprenant);
                      return (
                        <tr
                          key={apprenant._id}
                          className="border-b border-purple-50 hover:bg-purple-50 transition-colors"
                        >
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
                              className={`px-2 py-1 rounded-full text-xs font-medium ${statut.className}`}
                            >
                              {statut.text}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {filteredApprenants.length > 10 && (
                  <p className="text-center text-xs text-gray-400 mt-4">
                    + {filteredApprenants.length - 10} autres apprenants
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal d'import */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl">
            <div className="p-5 border-b border-purple-100 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <Upload size={20} className="text-purple-500" />
                Importer un fichier Excel
              </h3>
              <button
                onClick={() => {
                  setShowImportModal(false);
                  setFile(null);
                  setPreview([]);
                  setError(null);
                }}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="p-5">
              <div className="border-2 border-dashed border-purple-200 rounded-xl p-6 text-center hover:border-purple-400 transition-all">
                <FileSpreadsheet
                  size={40}
                  className="mx-auto text-purple-400 mb-3"
                />
                <p className="text-gray-600 mb-2">
                  Glissez-déposez votre fichier Excel ici
                </p>
                <p className="text-xs text-gray-400 mb-3">ou</p>
                <label className="cursor-pointer">
                  <span className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors text-sm">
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
                  <p className="mt-3 text-sm text-purple-600 flex items-center justify-center gap-1">
                    <CheckCircle size={14} />
                    {file.name}
                  </p>
                )}
              </div>

              {preview.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    Aperçu: {preview.length} lignes détectées
                  </p>
                  <div className="bg-purple-50 rounded-lg p-2 max-h-40 overflow-y-auto">
                    <p className="text-xs text-gray-500">
                      {Object.keys(preview[0] || {}).join(" | ")}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {preview.length} apprenants à importer
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowImportModal(false);
                    setFile(null);
                    setPreview([]);
                  }}
                  className="px-4 py-2 border border-purple-200 rounded-lg text-gray-700 hover:bg-purple-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleImport}
                  disabled={!file || loading}
                  className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors disabled:opacity-50 flex items-center gap-2"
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
          </div>
        </div>
      )}

      {/* Modal de visualisation de fichier */}
      {selectedFileForView && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[80vh] flex flex-col shadow-xl">
            <div className="p-5 border-b border-purple-100 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <FileSpreadsheet size={20} className="text-purple-500" />
                {selectedFileForView.name}
              </h3>
              <button
                onClick={() => {
                  setSelectedFileForView(null);
                  setFileContent([]);
                }}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <div className="mb-3 flex justify-between items-center">
                <p className="text-sm text-gray-500">
                  {fileContent.length} apprenants • Importé le{" "}
                  {new Date(selectedFileForView.date).toLocaleDateString()}
                </p>
                {!selectedFileForView.sent && (
                  <button
                    onClick={() => handleSendFileToAdmin(selectedFileForView)}
                    disabled={sending}
                    className="px-3 py-1.5 bg-emerald-500 text-white rounded-lg text-sm hover:bg-emerald-600 transition-colors flex items-center gap-2 disabled:opacity-50"
                  >
                    <Send size={14} />
                    Envoyer tout le fichier
                  </button>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-purple-50">
                      {fileContent.length > 0 &&
                        Object.keys(fileContent[0]).map((key) => (
                          <th
                            key={key}
                            className="text-left text-xs font-medium text-gray-600 uppercase px-3 py-2"
                          >
                            {key}
                          </th>
                        ))}
                    </tr>
                  </thead>
                  <tbody>
                    {fileContent.slice(0, 20).map((row, idx) => (
                      <tr key={idx} className="border-b border-purple-50">
                        {Object.values(row).map((val, i) => (
                          <td
                            key={i}
                            className="px-3 py-2 text-sm text-gray-700"
                          >
                            {String(val)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {fileContent.length > 20 && (
                  <p className="text-center text-xs text-gray-400 mt-4">
                    + {fileContent.length - 20} autres lignes
                  </p>
                )}
              </div>
            </div>

            <div className="p-5 border-t border-purple-100 flex justify-end gap-3">
              <button
                onClick={() => {
                  setSelectedFileForView(null);
                  setFileContent([]);
                }}
                className="px-4 py-2 border border-purple-200 rounded-lg text-gray-700 hover:bg-purple-50 transition-colors"
              >
                Fermer
              </button>
              {!selectedFileForView.sent && (
                <button
                  onClick={() => handleSendFileToAdmin(selectedFileForView)}
                  disabled={sending}
                  className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  <Send size={16} />
                  Envoyer à l'admin
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionApprenants;
