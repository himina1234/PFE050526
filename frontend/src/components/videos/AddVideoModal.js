import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { API_URL, getAuthToken } from '../../services/api';
import { X, Upload, Video, File, Link, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';

const AddVideoModal = ({ isOpen, onClose, formationId, onRefresh }) => {
  const [form, setForm] = useState({ 
    titre: "", 
    description: "", 
    url: "", 
    platform: "youtube", 
    thumbnail: "" 
  });
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const fileInputRef = useRef(null);
  const modalRef = useRef(null);

  // --- LOGIQUE IDENTIQUE ---
  const getYouTubeThumbnail = (url) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    const videoId = match && match[2].length === 11 ? match[2] : null;
    return videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : null;
  };

  const getYouTubeEmbedUrl = (url) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    const videoId = match && match[2].length === 11 ? match[2] : null;
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  };

  const handleUrlChange = (e) => {
    const newUrl = e.target.value;
    setForm({...form, url: newUrl});
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      const validTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'];
      if (!validTypes.includes(file.type)) {
        setErrorMessage("Format non supporté.");
        setTimeout(() => setErrorMessage(null), 3000);
        return;
      }
      if (file.size > 100 * 1024 * 1024) {
        setErrorMessage("Vidéo trop volumineuse (Max 100MB).");
        setTimeout(() => setErrorMessage(null), 3000);
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setForm({ ...form, titre: file.name.replace(/\.[^/.]+$/, ""), platform: "local", url: "" });
    }
  };

  const handleSubmit = async () => {
    if (!form.titre) { setErrorMessage("Titre requis"); scrollToTop(); return; }
    if (form.platform !== "local" && !form.url) { setErrorMessage("URL requise"); scrollToTop(); return; }
    if (form.platform === "local" && !selectedFile) { setErrorMessage("Fichier requis"); scrollToTop(); return; }
    
    setUploading(true);
    setUploadProgress(0);
    try {
      const token = getAuthToken();
      if (form.platform === "local" && selectedFile) {
        const formData = new FormData();
        formData.append("video", selectedFile);
        formData.append("titre", form.titre);
        formData.append("description", form.description || "");
        formData.append("type", "video");
        formData.append("platform", "local");
        await axios.post(`${API_URL}/formations/${formationId}/upload-video`, formData, {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (p) => setUploadProgress(Math.round((p.loaded * 100) / p.total))
        });
      } else {
        let videoData = { ...form, type: "video", thumbnail: "" };
        if (form.platform === "youtube" && form.url) {
          videoData.thumbnail = getYouTubeThumbnail(form.url);
          videoData.embedUrl = getYouTubeEmbedUrl(form.url);
        }
        await axios.post(`${API_URL}/formations/${formationId}/ressources`, videoData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      setSuccessMessage("Contenu publié !");
      setTimeout(() => { onRefresh(); onClose(); resetForm(); }, 1500);
    } catch (error) {
      setErrorMessage("Erreur lors de l'envoi.");
    } finally {
      setTimeout(() => { setUploading(false); setSuccessMessage(null); }, 1000);
    }
  };

  const resetForm = () => {
    setForm({ titre: "", description: "", url: "", platform: "youtube", thumbnail: "" });
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setUploadProgress(0);
  };

  const handleClose = () => { resetForm(); onClose(); };
  const scrollToTop = () => modalRef.current?.scrollTo({ top: 0, behavior: 'smooth' });

  useEffect(() => { if (!isOpen) resetForm(); }, [isOpen]);
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="bg-white/90 border border-white/20 rounded-[2.5rem] w-full max-w-xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.15)] transition-all">
        
        {/* Header avec un Mesh Gradient moderne */}
        <div className="relative bg-[#0055a2] px-8 py-8 overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-30 bg-[radial-gradient(circle_at_top_right,_#3b82f6,_transparent),_radial-gradient(circle_at_bottom_left,_#1d4ed8,_transparent)]"></div>
          <div className="relative flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center border border-white/20 shadow-inner">
                <Video size={28} className="text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-white tracking-tight">Studio Vidéo</h3>
                <p className="text-blue-100/80 text-sm font-medium">Propulsez votre formation</p>
              </div>
            </div>
            <button 
              onClick={handleClose} 
              className="w-10 h-10 bg-black/10 rounded-full flex items-center justify-center hover:bg-white hover:text-[#0055a2] transition-all duration-300 group"
            >
              <X size={20} className="text-white group-hover:text-[#0055a2] transition-colors" />
            </button>
          </div>
        </div>
        
        <div ref={modalRef} className="p-8 max-h-[75vh] overflow-y-auto custom-scrollbar">
          
          {/* Status Messages - Floating style */}
          {(errorMessage || successMessage) && (
            <div className={`mb-6 p-4 rounded-2xl flex items-center gap-3 animate-in slide-in-from-top-2 duration-300 ${
              errorMessage ? "bg-red-50 text-red-700 border border-red-100" : "bg-emerald-50 text-emerald-700 border border-emerald-100"
            }`}>
              {errorMessage ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
              <span className="text-sm font-bold">{errorMessage || successMessage}</span>
            </div>
          )}
          
          {/* Bento Source Selector */}
          <div className="mb-8 p-1.5 bg-slate-100/80 rounded-[1.5rem] flex gap-1">
              <button
                onClick={() => setForm({...form, platform: "youtube", url: ""})}
                className={`flex-1 py-3 rounded-[1.2rem] text-sm font-bold transition-all duration-300 flex items-center justify-center gap-2 ${
                  form.platform === "youtube" ? "bg-white text-slate-900 shadow-sm scale-[1.02]" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <Link size={16} /> YouTube
              </button>
              <button
                onClick={() => setForm({...form, platform: "local", url: ""})}
                className={`flex-1 py-3 rounded-[1.2rem] text-sm font-bold transition-all duration-300 flex items-center justify-center gap-2 ${
                  form.platform === "local" ? "bg-white text-slate-900 shadow-sm scale-[1.02]" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <Upload size={16} /> Fichier Local
              </button>
          </div>
          
          {/* Inputs avec focus effects */}
          <div className="space-y-6">
            <div className="group">
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Titre du module</label>
              <input 
                type="text" 
                placeholder="Ex: Introduction au React moderne" 
                value={form.titre} 
                onChange={(e) => setForm({...form, titre: e.target.value})} 
                className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-[#0055a2]/20 focus:bg-white focus:ring-0 transition-all outline-none text-slate-800 font-medium"
              />
            </div>
            
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Description</label>
              <textarea 
                placeholder="Que vont apprendre vos élèves ?" 
                value={form.description} 
                onChange={(e) => setForm({...form, description: e.target.value})} 
                rows="3" 
                className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-[#0055a2]/20 focus:bg-white focus:ring-0 transition-all outline-none text-slate-800 font-medium resize-none"
              />
            </div>
            
            {form.platform === "local" ? (
              <div className="animate-in fade-in zoom-in-95 duration-300">
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Média</label>
                <div 
                  className={`border-2 border-dashed rounded-[2rem] p-10 text-center cursor-pointer transition-all duration-500 ${
                    selectedFile ? "border-emerald-400 bg-emerald-50/30" : "border-slate-200 hover:border-[#0055a2] hover:bg-slate-50"
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input type="file" accept="video/*" onChange={handleFileSelect} className="hidden" ref={fileInputRef}/>
                  {selectedFile ? (
                    <div className="space-y-3">
                      <div className="w-16 h-16 bg-emerald-500 text-white rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-emerald-200">
                        <CheckCircle size={32} />
                      </div>
                      <p className="text-slate-900 font-bold">{selectedFile.name}</p>
                      <span className="px-3 py-1 bg-white rounded-full text-[10px] font-black text-slate-400 border border-slate-100 uppercase tracking-tighter">
                        {(selectedFile.size / (1024 * 1024)).toFixed(1)} MB
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto transition-transform group-hover:scale-110">
                        <Upload size={32} />
                      </div>
                      <p className="text-slate-500 font-medium italic text-sm">Glissez-déposez votre vidéo ici</p>
                    </div>
                  )}
                </div>
                {previewUrl && (
                  <div className="mt-6 rounded-3xl overflow-hidden shadow-xl border-4 border-white">
                    <video src={previewUrl} className="w-full aspect-video object-cover" controls />
                  </div>
                )}
              </div>
            ) : (
              <div className="animate-in fade-in zoom-in-95 duration-300">
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Lien YouTube</label>
                <div className="relative group">
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#0055a2] transition-colors">
                    <Sparkles size={20} />
                  </div>
                  <input 
                    type="text" 
                    placeholder="Collez l'URL ici..." 
                    value={form.url} 
                    onChange={handleUrlChange} 
                    className="w-full pl-14 pr-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-[#0055a2]/20 focus:bg-white focus:ring-0 transition-all outline-none text-slate-800 font-medium"
                  />
                </div>
                {form.url && <div className="mt-3 flex items-center gap-2 text-[11px] font-bold text-emerald-600 px-2"><Sparkles size={12}/> MINIATURE GÉNÉRÉE PAR IA</div>}
              </div>
            )}
          </div>

          {/* Progression modernisée */}
          {uploading && (
            <div className="mt-8 animate-in slide-in-from-bottom-4">
              <div className="flex justify-between items-end mb-3">
                <span className="text-sm font-black text-slate-800 uppercase italic">Transmission...</span>
                <span className="text-2xl font-black text-[#0055a2]">{uploadProgress}%</span>
              </div>
              <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden p-1">
                <div 
                  className="bg-gradient-to-r from-blue-600 to-indigo-500 h-full rounded-full transition-all duration-500 ease-out relative" 
                  style={{ width: `${uploadProgress}%` }}
                >
                    <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.3)_50%,transparent_100%)] animate-[shimmer_2s_infinite]"></div>
                </div>
              </div>
            </div>
          )}
          
          {/* Actions */}
          <div className="flex gap-4 mt-10">
            <button 
              onClick={handleClose} 
              className="flex-1 py-4 text-slate-500 font-bold hover:text-slate-800 transition-colors"
            >
              Plus tard
            </button>
            <button 
              onClick={handleSubmit} 
              disabled={uploading} 
              className="flex-[2] py-4 bg-[#0055a2] text-white rounded-[1.2rem] font-bold shadow-[0_10px_25px_rgba(0,85,162,0.3)] hover:shadow-[0_15px_30px_rgba(0,85,162,0.4)] hover:-translate-y-1 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-3"
            >
              {uploading ? (
                <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Lancer la publication <CheckCircle size={18}/></>
              )}
            </button>
          </div>
        </div>
      </div>
      <style jsx>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
};

export default AddVideoModal;