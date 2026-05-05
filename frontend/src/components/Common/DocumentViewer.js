// src/components/common/DocumentViewer.js
import React from 'react';
import { X, Download, FileText } from 'lucide-react';

const DocumentViewer = ({ fileUrl, title, fileType, onClose }) => {
  const renderViewer = () => {
    switch (fileType) {
      case 'pdf':
        return (
          <iframe
            src={`${fileUrl}#toolbar=0`}
            className="w-full h-full"
            title={title}
          />
        );
      case 'image':
        return (
          <img
            src={fileUrl}
            alt={title}
            className="max-w-full max-h-full object-contain"
          />
        );
      case 'word':
      case 'excel':
      case 'powerpoint':
        return (
          <iframe
            src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(fileUrl)}`}
            className="w-full h-full"
            title={title}
          />
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <FileText size={64} className="text-gray-400 mb-4" />
            <p className="text-gray-600 mb-4">Aperçu non disponible</p>
            <a
              href={fileUrl}
              download
              className="px-4 py-2 bg-[#0055a2] text-white rounded-lg hover:bg-[#004080]"
            >
              Télécharger le fichier
            </a>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b bg-gradient-to-r from-gray-50 to-white">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
            <p className="text-xs text-gray-500 mt-0.5">{fileType.toUpperCase()}</p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={fileUrl}
              download
              className="p-2 text-gray-500 hover:text-[#0055a2] hover:bg-gray-100 rounded-lg transition"
              title="Télécharger"
            >
              <Download size={18} />
            </a>
            <button
              onClick={onClose}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition"
            >
              <X size={18} />
            </button>
          </div>
        </div>
        
        {/* Viewer */}
        <div className="flex-1 overflow-auto bg-gray-100">
          {renderViewer()}
        </div>
      </div>
    </div>
  );
};

export default DocumentViewer;