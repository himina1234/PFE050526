import React from "react";
import { Download, ExternalLink, Video, Link as LinkIcon, FileText } from "lucide-react";

const ResourcesSection = ({ ressources }) => {
  const getTypeIcon = (type) => {
    switch (type) {
      case "video": return <Video size={16} className="text-rose-500" />;
      case "lien": return <LinkIcon size={16} className="text-sky-500" />;
      default: return <FileText size={16} className="text-slate-500" />;
    }
  };

  if (ressources.length === 0) return null;

  return (
    <div className="bg-slate-900 rounded-2xl p-6 mb-10 shadow-xl shadow-slate-200 text-white relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16 blur-3xl" />
      <h3 className="text-sm font-bold mb-4 flex items-center gap-2 uppercase tracking-widest text-indigo-300">
        <Download size={16} /> Documents & Liens
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {ressources.map(r => (
          <a key={r._id} href={r.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition-all group">
            <div className="p-2 bg-white/10 rounded-lg group-hover:scale-110 transition-transform">{getTypeIcon(r.type)}</div>
            <span className="text-xs font-bold truncate flex-1">{r.titre}</span>
            <ExternalLink size={12} className="text-white/30" />
          </a>
        ))}
      </div>
    </div>
  );
};

export default ResourcesSection;