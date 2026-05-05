// src/components/resources/ResourcesTab.js
import React, { useState } from 'react';
import axios from 'axios';
import { Plus, FolderOpen, FileText, Link as LinkIcon, Trash2, Download, Eye, File, FileImage, FileSpreadsheet, Presentation } from 'lucide-react';
import AddResourceModal from './AddResourceModal';
import DocumentViewer from '../common/DocumentViewer'; // Vérifie que le chemin est correct

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const ResourcesTab = ({ resources, formationId, onRefresh }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  
  const nonVideoResources = resources.filter(r => r.type !== "video");

  const getFileType = (url, type) => {
    if (type === 'document') {
      if (url?.endsWith('.pdf')) return 'pdf';
      if (url?.endsWith('.jpg') || url?.endsWith('.jpeg') || url?.endsWith('.png') || url?.endsWith('.gif')) return 'image';
      if (url?.endsWith('.doc') || url?.endsWith('.docx')) return 'word';
      if (url?.endsWith('.xls') || url?.endsWith('.xlsx')) return 'excel';
      if (url?.endsWith('.ppt') || url?.endsWith('.pptx')) return 'powerpoint';
      return 'document';
    }
    return type;
  };

  const getFileIcon = (url, type) => {
    const fileType = getFileType(url, type);
    switch(fileType) {
      case 'pdf': return <FileText size={18} className="text-red-500" />;
      case 'image': return <FileImage size={18} className="text-blue-500" />;
      case 'word': return <FileText size={18} className="text-indigo-500" />;
      case 'excel': return <FileSpreadsheet size={18} className="text-green-500" />;
      case 'powerpoint': return <Presentation size={18} className="text-orange-500" />;
      default: return <File size={18} className="text-gray-500" />;
    }
  };

  const openDocument = (resource) => {
    const fileType = getFileType(resource.url, resource.type);
    setSelectedDocument({
      url: resource.url,
      title: resource.titre,
      type: fileType
    });
    setShowDocumentViewer(true);
  };

  const handleDelete = async (resourceId) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette ressource ?")) return;
    
    setDeletingId(resourceId);
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_URL}/formations/${formationId}/ressources/${resourceId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      onRefresh();
    } catch (error) {
      console.error("Erreur:", error);
      alert("Erreur lors de la suppression");
    } finally {
      setDeletingId(null);
    }
  };

  if (nonVideoResources.length === 0) {
    return (
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Ressources</h2>
          <button onClick={() => setShowAddModal(true)} className="px-4 py-2 bg-[#0055a2] text-white rounded-lg text-sm flex items-center gap-2">
            <Plus size={16} /> Ajouter
          </button>
        </div>
        <div className="text-center py-12 bg-white rounded-2xl">
          <FolderOpen size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Aucune ressource</p>
          <button onClick={() => setShowAddModal(true)} className="mt-4 px-4 py-2 bg-[#0055a2] text-white rounded-lg text-sm">Ajouter</button>
        </div>
        <AddResourceModal isOpen={showAddModal} onClose={() => setShowAddModal(false)} formationId={formationId} onRefresh={onRefresh} />
      </div>
    );
  }

  return (
    <>
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Ressources pédagogiques</h2>
          <button onClick={() => setShowAddModal(true)} className="px-4 py-2 bg-[#0055a2] text-white rounded-lg text-sm flex items-center gap-2">
            <Plus size={16} /> Ajouter
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {nonVideoResources.map((r) => (
            <div key={r._id} className="bg-white rounded-xl border p-4 hover:shadow-md transition-all duration-300 group">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  {getFileIcon(r.url, r.type)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-800 truncate">{r.titre}</h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {getFileType(r.url, r.type).toUpperCase()} • {r.description?.substring(0, 60)}...
                  </p>
                  <div className="flex items-center gap-3 mt-2">
                    <button
                      onClick={() => openDocument(r)}
                      className="text-xs text-[#0055a2] hover:text-[#004080] flex items-center gap-1"
                    >
                      <Eye size={14} /> Lire
                    </button>
                    <a
                      href={r.url}
                      download
                      className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
                    >
                      <Download size={14} /> Télécharger
                    </a>
                  </div>
                </div>
                
                <button
                  onClick={() => handleDelete(r._id)}
                  disabled={deletingId === r._id}
                  className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition opacity-0 group-hover:opacity-100 disabled:opacity-50"
                >
                  {deletingId === r._id ? (
                    <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Trash2 size={16} />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
        
        <AddResourceModal isOpen={showAddModal} onClose={() => setShowAddModal(false)} formationId={formationId} onRefresh={onRefresh} />
      </div>

      {/* Lecteur de documents */}
      {showDocumentViewer && selectedDocument && (
        <DocumentViewer
          fileUrl={selectedDocument.url}
          title={selectedDocument.title}
          fileType={selectedDocument.type}
          onClose={() => setShowDocumentViewer(false)}
        />
      )}
    </>
  );
};

export default ResourcesTab;