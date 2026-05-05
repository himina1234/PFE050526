import React, { useState, useRef } from 'react';
import axios from 'axios';
import { X, Upload, FileText, Link, AlertCircle, CheckCircle, Loader2, Globe, FileUp, Trash2 } from 'lucide-react';
import { API_URL, getAuthToken } from '../../services/api';

const AddResourceModal = ({ isOpen, onClose, formationId, onRefresh }) => {
  const [form, setForm] = useState({ titre: "", type: "document", url: "", description: "" });
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);

  // --- Logique de gestion des fichiers ---
  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 20 * 1024 * 1024) {
        setErrorMessage("Fichier trop volumineux. Maximum 20MB.");
        setTimeout(() => setErrorMessage(null), 3000);
        return;
      }
      setSelectedFile(file);
      // Remplit automatiquement le titre avec le nom du fichier (sans extension)
      setForm(prev => ({ ...prev, titre: file.name.replace(/\.[^/.]+$/, "") }));
      setErrorMessage(null);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const resetForm = () => {
    setForm({ titre: "", type: "document", url: "", description: "" });
    setSelectedFile(null);
    setErrorMessage(null);
    setSuccessMessage(null);
    setUploadProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // --- Soumission ---
  const handleSubmit = async () => {
    if (!form.titre) return setErrorMessage("Le titre est requis");
    
    setLoading(true);
    const token = getAuthToken();

    try {
      if (form.type === "document") {
        const formData = new FormData();
        formData.append("document", selectedFile);
        formData.append("titre", form.titre);
        formData.append("description", form.description);
        formData.append("type", "document");

        await axios.post(`${API_URL}/formations/${formationId}/upload-document`, formData, {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (p) => setUploadProgress(Math.round((p.loaded * 100) / p.total))
        });
      } else {
        await axios.post(`${API_URL}/formations/${formationId}/ressources`, form, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      setSuccessMessage("Ressource ajoutée !");
      setTimeout(() => {
        onRefresh();
        onClose();
        resetForm();
      }, 1500);
    } catch (error) {
      setErrorMessage("Erreur lors de l'enregistrement");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={onClose} />
      
      {/* Modal Container */}
      <div className="relative bg-white w-full max-w-lg rounded-[2rem] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-300">
        
        {/* HEADER (Fixe) */}
        <div className="px-8 pt-8 pb-4 flex justify-between items-start flex-shrink-0">
          <div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">Nouvelle Ressource</h3>
            <p className="text-slate-500 text-sm">Ajoutez des documents ou des liens externes</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        {/* BODY (Scrollable) */}
        <div className="flex-1 overflow-y-auto px-8 py-2 custom-scrollbar">
          {/* Alert Messages */}
          {(errorMessage || successMessage) && (
            <div className={`mb-6 p-4 rounded-2xl flex items-center gap-3 ${
              errorMessage ? "bg-red-50 text-red-600 border border-red-100" : "bg-emerald-50 text-emerald-600 border border-emerald-100"
            }`}>
              {errorMessage ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
              <p className="text-sm font-medium">{errorMessage || successMessage}</p>
            </div>
          )}

          {/* Type Toggle */}
          <div className="flex bg-slate-100 p-1 rounded-xl mb-8 sticky top-0 z-10">
            <button
              onClick={() => { setForm({...form, type: "document"}); setSelectedFile(null); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${
                form.type === "document" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"
              }`}
            >
              <FileUp size={16} /> Document
            </button>
            <button
              onClick={() => { setForm({...form, type: "lien"}); setSelectedFile(null); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${
                form.type === "lien" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"
              }`}
            >
              <Globe size={16} /> Lien Web
            </button>
          </div>

          <div className="space-y-6 pb-4">
            {/* Input Titre */}
            <div>
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 block ml-1">Titre</label>
              <input
                type="text"
                value={form.titre}
                onChange={(e) => setForm({...form, titre: e.target.value})}
                placeholder="Nom de la ressource..."
                className="w-full bg-slate-50 border border-slate-200 px-5 py-4 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all"
              />
            </div>

            {/* Conditionnel: Upload ou Lien */}
            {form.type === "document" ? (
              <div>
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 block ml-1">Fichier</label>
                <div 
                  onClick={() => !selectedFile && fileInputRef.current.click()}
                  className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer ${
                    selectedFile ? "border-emerald-200 bg-emerald-50" : "border-slate-200 hover:border-blue-400 hover:bg-blue-50"
                  }`}
                >
                  <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" accept=".pdf,.doc,.docx,.jpg,.png" />
                  
                  {selectedFile ? (
                    <div className="flex items-center justify-between text-left">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600">
                          <FileText size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 truncate max-w-[180px]">{selectedFile.name}</p>
                          <p className="text-xs text-slate-400">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); removeFile(); }} className="p-2 hover:bg-red-100 text-red-500 rounded-lg">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <Upload className="text-slate-300 mb-2" size={32} />
                      <p className="text-sm font-bold text-slate-600">Cliquez pour uploader</p>
                      <p className="text-xs text-slate-400 mt-1">PDF, Images, Word (Max 20MB)</p>
                    </div>
                  )}
                </div>
                {loading && uploadProgress > 0 && (
                  <div className="mt-4 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                  </div>
                )}
              </div>
            ) : (
              <div>
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 block ml-1">URL du lien</label>
                <div className="relative">
                  <Link className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    type="url"
                    value={form.url}
                    onChange={(e) => setForm({...form, url: e.target.value})}
                    placeholder="https://exemple.com"
                    className="w-full bg-slate-50 border border-slate-200 pl-12 pr-5 py-4 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
              </div>
            )}

            {/* Description */}
            <div>
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 block ml-1">Description (Optionnel)</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({...form, description: e.target.value})}
                placeholder="Expliquez l'utilité de cette ressource..."
                rows="3"
                className="w-full bg-slate-50 border border-slate-200 px-5 py-4 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all resize-none"
              />
            </div>
          </div>
        </div>

        {/* FOOTER (Fixe) */}
        <div className="p-8 border-t border-slate-50 flex-shrink-0 bg-white">
          <div className="flex gap-4">
            <button onClick={onClose} className="flex-1 py-4 font-bold text-slate-500 hover:bg-slate-50 rounded-2xl transition-all">
              Annuler
            </button>
            <button 
              onClick={handleSubmit}
              disabled={loading || (form.type === 'document' && !selectedFile) || (form.type === 'lien' && !form.url)}
              className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-600 disabled:bg-slate-200 disabled:text-slate-400 transition-all shadow-lg shadow-slate-200"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : <CheckCircle size={20} />}
              {loading ? "Traitement..." : "Ajouter la ressource"}
            </button>
          </div>
        </div>

        {/* Custom CSS for Scrollbar */}
        <style dangerouslySetInnerHTML={{ __html: `
          .custom-scrollbar::-webkit-scrollbar { width: 5px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 10px; }
        `}} />
      </div>
    </div>
  );
};

export default AddResourceModal;