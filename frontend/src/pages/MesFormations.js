import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  BookOpen,
  Users,
  Calendar,
  Search,
  Eye,
  CheckCircle,
  Clock,
  Power,
  UserCheck,
  Building2,
  Mail,
  CreditCard,
  Shield,
  FileText,
  Laptop,
  ArrowRight,
  LayoutGrid,
  ChevronRight,
  Filter,
  X,
  TrendingUp,
  Award,
  Sparkles,
  GraduationCap,
  Timer,
  Star,
  PlayCircle,
  Phone
} from "lucide-react";

const MesFormations = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [formations, setFormations] = useState([]);
  const [filteredFormations, setFilteredFormations] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [apprenantsCount, setApprenantsCount] = useState({});
  const [apprenantsDetails, setApprenantsDetails] = useState({});
  const [userService, setUserService] = useState(null);
  const [serviceIcon, setServiceIcon] = useState(null);
  const [selectedStatut, setSelectedStatut] = useState("all");
  const [viewMode, setViewMode] = useState("grid");
  const [stats, setStats] = useState({ totalApprenants: 0 });
  const navigate = useNavigate();

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
  const getAuthToken = () => localStorage.getItem("token");

  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser");
    if (!savedUser) {
      navigate("/login");
      return;
    }
    setCurrentUser(JSON.parse(savedUser));
  }, [navigate]);

  const getServiceIconComponent = useCallback((serviceNom) => {
    const iconProps = { size: 28, className: "text-indigo-600" };
    const iconMap = {
      "RH & Moyens Généraux": <UserCheck {...iconProps} />,
      "Exploitation des Services Postaux": <Mail {...iconProps} />,
      "Services Monétiques & Financiers": <CreditCard {...iconProps} />,
      "Informatique": <Laptop {...iconProps} />,
      "Budget & Comptabilité": <FileText {...iconProps} />,
      "Inspection": <Shield {...iconProps} />
    };
    return iconMap[serviceNom] || <Building2 {...iconProps} />;
  }, []);

  const countApprenantsByFormation = useCallback(async (token, formationsList) => {
    try {
      const affectationsResponse = await axios.get(`${API_URL}/affectations`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      const usersResponse = await axios.get(`${API_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      const allUsers = usersResponse.data.data || [];
      
      if (affectationsResponse.data.success) {
        const counts = {};
        const details = {};
        
        for (const formation of formationsList) {
          const formationId = formation._id;
          const formationAffectations = affectationsResponse.data.data.filter(
            (a) => a.userType === "apprenants" && a.formationId === formationId && a.statut === "active"
          );
          
          counts[formationId] = formationAffectations.length;
          
          details[formationId] = formationAffectations.map(aff => {
            const user = allUsers.find(u => (u._id || u.id) === aff.userId);
            return {
              id: aff.userId,
              nom: user?.nom || aff.userNom || "Inconnu",
              prenom: user?.prenom || "",
              email: user?.email || "",
              telephone: user?.telephone || "",
              matricule: user?.matricule || "",
              dateAffectation: aff.dateAffectation
            };
          });
        }
        
        setApprenantsCount(counts);
        setApprenantsDetails(details);
        
        const total = Object.values(counts).reduce((a, b) => a + b, 0);
        setStats(prev => ({ ...prev, totalApprenants: total }));
      }
    } catch (error) { 
      console.error("Error counting apprenants:", error);
    }
  }, [API_URL]);

  const fetchFormateurService = useCallback(async () => {
    try {
      const token = getAuthToken();
      if (!token) return setIsLoading(false);

      const userId = currentUser?._id || currentUser?.id;
      
      const affResp = await axios.get(`${API_URL}/affectations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (affResp.data.success) {
        const userAff = affResp.data.data.find(a => a.userId === userId && a.userType === "formateurs-ap");
        if (!userAff) {
          setUserService(null);
          setIsLoading(false);
          return;
        }

        const sName = userAff.serviceNom || userAff.serviceId;
        setUserService(sName);
        setServiceIcon(getServiceIconComponent(sName));

        const formResp = await axios.get(`${API_URL}/formations`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (formResp.data.success) {
          const sFormations = formResp.data.data.filter(f => f.domaine === sName);
          setFormations(sFormations);
          setFilteredFormations(sFormations);
          
          if (sFormations.length > 0) {
            await countApprenantsByFormation(token, sFormations);
          }
        }
      }
    } catch (error) { 
      console.error("Error fetching formations:", error);
    } finally { 
      setIsLoading(false);
    }
  }, [currentUser, API_URL, getServiceIconComponent, countApprenantsByFormation]);

  useEffect(() => {
    if (currentUser?.role === "formateur") fetchFormateurService();
    else if (currentUser) setIsLoading(false);
  }, [currentUser, fetchFormateurService]);

  useEffect(() => {
    let filtered = formations;
    
    if (searchTerm) {
      filtered = filtered.filter(f => 
        f.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (selectedStatut !== "all") {
      filtered = filtered.filter(f => f.statut === selectedStatut);
    }
    
    setFilteredFormations(filtered);
  }, [searchTerm, formations, selectedStatut]);

  const getStatutBadge = (f) => {
    if (f.statut === "inactif") {
      return (
        <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-gray-100 text-gray-500">
          <Power size={12} className="animate-pulse"/> Inactif
        </span>
      );
    }
    return (
      <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-100 text-emerald-700">
        <Sparkles size={12}/> Actif
      </span>
    );
  };

  const getProgressColor = (progress) => {
    if (progress >= 75) return "bg-emerald-500";
    if (progress >= 50) return "bg-blue-500";
    if (progress >= 25) return "bg-amber-500";
    return "bg-red-500";
  };

  const FormationCard = ({ formation }) => {
    const [showApprenants, setShowApprenants] = useState(false);
    const apprenantCount = apprenantsCount[formation._id] || 0;
    const progress = Math.min(Math.floor((apprenantCount / 50) * 100), 100);
    const formationApprenants = apprenantsDetails[formation._id] || [];

    return (
      <div className="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full overflow-hidden transform hover:-translate-y-1">
        <div className="relative h-2 w-full bg-gradient-to-r from-indigo-500 to-blue-500 transform origin-left transition-transform duration-300 group-hover:scale-x-110" />
        
        <div className="p-6 flex-1">
          <div className="flex justify-between items-start mb-4">
            {getStatutBadge(formation)}
            <div className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-lg">
              <Timer size={12} className="text-slate-500" />
              <span className="text-xs font-bold text-slate-600">
                {formation.duree || "Flexible"}
              </span>
            </div>
          </div>

          <h3 className="text-xl font-bold text-slate-800 mb-2 line-clamp-2 group-hover:text-indigo-600 transition-colors">
            {formation.titre}
          </h3>
          
          <p className="text-slate-500 text-sm leading-relaxed line-clamp-2 mb-4">
            {formation.description || "Aucune description disponible pour ce module."}
          </p>

          <div className="space-y-3 mb-4">
            <div className="flex items-center gap-2 text-slate-600 text-sm bg-slate-50 p-2 rounded-xl">
              <Calendar size={16} className="text-indigo-500" />
              <span className="font-medium">
                {formation.dateDebut ? 
                  new Date(formation.dateDebut).toLocaleDateString("fr-FR", { 
                    day: 'numeric', 
                    month: 'short',
                    year: 'numeric'
                  }) : "Date à définir"}
              </span>
            </div>
            
            <div className="flex items-center justify-between text-sm">
              <button
                onClick={() => setShowApprenants(!showApprenants)}
                className="flex items-center gap-2 text-slate-600 hover:text-indigo-600 transition-colors"
              >
                <Users size={16} className="text-indigo-500" />
                <span className="font-medium">
                  {apprenantCount} apprenant(s) affecté(s)
                </span>
                <ChevronRight size={14} className={`transition-transform duration-200 ${showApprenants ? 'rotate-90' : ''}`} />
              </button>
              <div className="flex items-center gap-1">
                <Star size={14} className="text-amber-400 fill-amber-400" />
                <span className="text-xs text-slate-500">
                  {formation.niveau || "Débutant"}
                </span>
              </div>
            </div>

            {/* Tableau des apprenants */}
            {showApprenants && (
              <div className="mt-4 bg-slate-50 rounded-xl overflow-hidden border border-slate-200">
                {formationApprenants.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-slate-200">
                        <tr>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Apprenant
                          </th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Matricule
                          </th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Contact
                          </th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Date d'affectation
                          </th>
                          <th className="text-center px-4 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {formationApprenants.map((apprenant, idx) => (
                          <tr key={apprenant.id || idx} className="hover:bg-white transition-colors">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
                                  <span className="text-xs font-bold text-indigo-600">
                                    {apprenant.prenom?.charAt(0)}{apprenant.nom?.charAt(0)}
                                  </span>
                                </div>
                                <div>
                                  <p className="font-medium text-slate-800">
                                    {apprenant.prenom} {apprenant.nom}
                                  </p>
                                  <p className="text-xs text-slate-400 font-mono">
                                    ID: {apprenant.id?.slice(-8) || "N/A"}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded-md">
                                {apprenant.matricule || "N/A"}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div>
                                <p className="text-slate-600 text-xs flex items-center gap-1">
                                  <Mail size={12} className="text-slate-400" />
                                  {apprenant.email || "N/A"}
                                </p>
                                <p className="text-slate-500 text-xs mt-1 flex items-center gap-1">
                                  <Phone size={12} className="text-slate-400" />
                                  {apprenant.telephone || "Non renseigné"}
                                </p>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1 text-xs text-slate-500">
                                <Calendar size={12} className="text-slate-400" />
                                {apprenant.dateAffectation 
                                  ? new Date(apprenant.dateAffectation).toLocaleDateString("fr-FR", {
                                      day: '2-digit',
                                      month: '2-digit',
                                      year: 'numeric'
                                    })
                                  : "Non spécifiée"}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <button
                                onClick={() => navigate(`/apprenants/${apprenant.id}`)}
                                className="p-1.5 text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors"
                                title="Voir détails"
                              >
                                <Eye size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="w-12 h-12 mx-auto bg-amber-100 rounded-full flex items-center justify-center mb-3">
                      <Users size={20} className="text-amber-600" />
                    </div>
                    <p className="text-sm text-amber-600 font-medium">Aucun apprenant inscrit</p>
                    <p className="text-xs text-amber-500 mt-1">Cette formation n'a pas encore d'apprenants affectés</p>
                  </div>
                )}
              </div>
            )}

            {/* Progress Bar */}
            <div className="space-y-1 mt-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Capacité disponible</span>
                <span className="font-medium text-slate-700">
                  {apprenantCount}/50 inscrits
                </span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${getProgressColor(progress)} transition-all duration-500 rounded-full`}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="p-5 bg-slate-50 border-t border-slate-100">
          <button
            onClick={() => navigate(`/formations/${formation._id}/contenu`)}
            className="w-full py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-semibold text-sm shadow-sm hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all duration-300 flex items-center justify-center gap-2 group/btn"
          >
            <PlayCircle size={18} className="group-hover/btn:animate-pulse" />
            <span>Gérer le contenu</span>
            <ArrowRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    );
  };

  const FormationListItem = ({ formation }) => {
    const [showApprenants, setShowApprenants] = useState(false);
    const apprenantCount = apprenantsCount[formation._id] || 0;
    const formationApprenants = apprenantsDetails[formation._id] || [];

    return (
      <div className="bg-white rounded-xl border border-slate-200 hover:shadow-md transition-all hover:border-indigo-200">
        <div className="p-4">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  {getStatutBadge(formation)}
                  <h3 className="font-bold text-slate-800 text-lg">{formation.titre}</h3>
                </div>
                <p className="text-sm text-slate-500">{formation.description}</p>
                <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Calendar size={12} />
                    {formation.dateDebut ? new Date(formation.dateDebut).toLocaleDateString("fr-FR") : "Date flexible"}
                  </span>
                  <button
                    onClick={() => setShowApprenants(!showApprenants)}
                    className="flex items-center gap-1 hover:text-indigo-600 transition-colors font-medium"
                  >
                    <Users size={12} />
                    {apprenantCount} apprenant(s) affecté(s)
                    <ChevronRight size={12} className={`transition-transform duration-200 ${showApprenants ? 'rotate-90' : ''}`} />
                  </button>
                </div>
              </div>
              <button
                onClick={() => navigate(`/formations/${formation._id}/contenu`)}
                className="px-5 py-2 bg-indigo-50 text-indigo-600 rounded-lg font-medium text-sm hover:bg-indigo-600 hover:text-white transition-all flex items-center gap-2 whitespace-nowrap"
              >
                Gérer <ChevronRight size={16} />
              </button>
            </div>

            {showApprenants && (
              <div className="mt-4 bg-slate-50 rounded-xl overflow-hidden border border-slate-200">
                {formationApprenants.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-slate-200">
                        <tr>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Apprenant
                          </th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Matricule
                          </th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Contact
                          </th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Date d'affectation
                          </th>
                          <th className="text-center px-4 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {formationApprenants.map((apprenant, idx) => (
                          <tr key={apprenant.id || idx} className="hover:bg-white transition-colors">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center flex-shrink-0">
                                  <span className="text-xs font-bold text-indigo-600">
                                    {apprenant.prenom?.charAt(0)}{apprenant.nom?.charAt(0)}
                                  </span>
                                </div>
                                <div>
                                  <p className="font-semibold text-slate-800">
                                    {apprenant.prenom} {apprenant.nom}
                                  </p>
                                  <p className="text-xs text-slate-400 font-mono">
                                    ID: {apprenant.id?.slice(-8) || "N/A"}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded-md">
                                {apprenant.matricule || "N/A"}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="space-y-0.5">
                                <p className="text-slate-600 text-xs flex items-center gap-1">
                                  <Mail size={12} className="text-slate-400" />
                                  {apprenant.email || "N/A"}
                                </p>
                                <p className="text-slate-500 text-xs flex items-center gap-1">
                                  <Phone size={12} className="text-slate-400" />
                                  {apprenant.telephone || "Non renseigné"}
                                </p>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1 text-xs text-slate-500">
                                <Calendar size={12} className="text-slate-400" />
                                {apprenant.dateAffectation 
                                  ? new Date(apprenant.dateAffectation).toLocaleDateString("fr-FR", {
                                      day: '2-digit',
                                      month: '2-digit',
                                      year: 'numeric'
                                    })
                                  : "Non spécifiée"}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => navigate(`/apprenants/${apprenant.id}`)}
                                  className="p-1.5 text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors"
                                  title="Voir détails"
                                >
                                  <Eye size={16} />
                                </button>
                                <button
                                  onClick={() => window.location.href = `mailto:${apprenant.email}`}
                                  className="p-1.5 text-emerald-600 hover:bg-emerald-100 rounded-lg transition-colors"
                                  title="Contacter"
                                >
                                  <Mail size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    
                    <div className="px-4 py-3 bg-indigo-50/50 border-t border-slate-200 text-xs text-slate-600 flex justify-between items-center">
                      <span>Total: {formationApprenants.length} apprenant(s)</span>
                      <span className="text-indigo-600">
                        Dernière mise à jour: {new Date().toLocaleDateString("fr-FR")}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="w-12 h-12 mx-auto bg-amber-100 rounded-full flex items-center justify-center mb-3">
                      <Users size={20} className="text-amber-600" />
                    </div>
                    <p className="text-sm text-amber-600 font-medium">Aucun apprenant inscrit</p>
                    <p className="text-xs text-amber-500 mt-1">Cette formation n'a pas encore d'apprenants affectés</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (isLoading) return (
    <div className="flex flex-col justify-center items-center h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      <div className="relative">
        <div className="w-20 h-20 border-4 border-indigo-100 rounded-full animate-ping absolute"></div>
        <div className="w-20 h-20 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin relative"></div>
      </div>
      <div className="mt-8 text-center">
        <p className="text-slate-600 font-medium">Chargement de vos formations...</p>
        <p className="text-sm text-slate-400 mt-1">Préparation de votre espace pédagogique</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
      <div className="max-w-7xl mx-auto px-4 py-8 lg:py-12">
        
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-10 gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-indigo-600">
              <GraduationCap size={24} />
              <span className="text-sm font-semibold uppercase tracking-wider">Espace Formateur</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
              Mes Formations
            </h1>
            <p className="text-slate-500 text-lg">
              Gérez et animez vos parcours pédagogiques
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
              <input
                type="text"
                placeholder="Rechercher un module..."
                className="w-full sm:w-80 pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2.5 rounded-lg transition-all ${viewMode === "grid" ? "bg-indigo-600 text-white shadow-md" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"}`}
              >
                <LayoutGrid size={18} />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2.5 rounded-lg transition-all ${viewMode === "list" ? "bg-indigo-600 text-white shadow-md" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"}`}
              >
                <Filter size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        {userService && formations.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500 font-medium">Modules actifs</p>
                  <p className="text-3xl font-bold text-slate-800 mt-1">{formations.filter(f => f.statut === "actif").length}</p>
                </div>
                <div className="bg-emerald-100 p-3 rounded-xl">
                  <BookOpen size={24} className="text-emerald-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500 font-medium">Total apprenants</p>
                  <p className="text-3xl font-bold text-slate-800 mt-1">{stats.totalApprenants}</p>
                </div>
                <div className="bg-blue-100 p-3 rounded-xl">
                  <Users size={24} className="text-blue-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500 font-medium">Taux moyen</p>
                  <p className="text-3xl font-bold text-slate-800 mt-1">{formations.length > 0 ? Math.floor((stats.totalApprenants / (formations.length * 50)) * 100) : 0}%</p>
                </div>
                <div className="bg-amber-100 p-3 rounded-xl">
                  <TrendingUp size={24} className="text-amber-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500 font-medium">Moy. par module</p>
                  <p className="text-3xl font-bold text-slate-800 mt-1">{formations.length > 0 ? Math.floor(stats.totalApprenants / formations.length) : 0}</p>
                </div>
                <div className="bg-purple-100 p-3 rounded-xl">
                  <Award size={24} className="text-purple-600" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Service Highlight Card */}
        {userService ? (
          <div className="mb-10 bg-gradient-to-r from-indigo-600 via-indigo-700 to-indigo-800 rounded-2xl p-1 shadow-xl overflow-hidden">
            <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-blue-800 rounded-2xl p-6 text-white relative">
              <div className="absolute top-0 right-0 opacity-5">
                <GraduationCap size={200} />
              </div>
              
              <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
                <div className="bg-white/20 backdrop-blur-md p-4 rounded-2xl border border-white/20">
                  {React.cloneElement(serviceIcon, { className: "text-white", size: 40 })}
                </div>
                
                <div className="flex-1 text-center md:text-left">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 border border-white/30 text-xs font-bold uppercase tracking-wider mb-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    Service Actif
                  </div>
                  <h2 className="text-2xl md:text-3xl font-black mb-1">{userService}</h2>
                  <p className="text-indigo-100 text-sm">Votre département de rattachement</p>
                </div>

                <div className="flex flex-wrap gap-4">
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2 text-center">
                    <div className="text-2xl font-bold">{formations.length}</div>
                    <div className="text-xs text-indigo-200">Formations</div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2 text-center">
                    <div className="text-2xl font-bold">{stats.totalApprenants}</div>
                    <div className="text-xs text-indigo-200">Apprenants</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mb-10 bg-amber-50 rounded-2xl p-8 border border-amber-200 flex flex-col items-center text-center">
            <div className="p-4 bg-amber-100 rounded-2xl text-amber-600 mb-4">
              <Building2 size={48} />
            </div>
            <h2 className="text-xl font-bold text-amber-900">Aucun service affecté</h2>
            <p className="text-amber-700 mt-2 max-w-md">
              Votre compte n'est lié à aucun département. Contactez l'administration pour recevoir vos accès de formateur.
            </p>
          </div>
        )}

        {/* Filter Tabs */}
        {formations.length > 0 && (
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            <button
              onClick={() => setSelectedStatut("all")}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all whitespace-nowrap ${selectedStatut === "all" ? "bg-indigo-600 text-white shadow-md" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"}`}
            >
              Tous ({formations.length})
            </button>
            <button
              onClick={() => setSelectedStatut("actif")}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all whitespace-nowrap ${selectedStatut === "actif" ? "bg-emerald-600 text-white shadow-md" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"}`}
            >
              Actifs ({formations.filter(f => f.statut === "actif").length})
            </button>
            <button
              onClick={() => setSelectedStatut("inactif")}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all whitespace-nowrap ${selectedStatut === "inactif" ? "bg-gray-600 text-white shadow-md" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"}`}
            >
              Inactifs ({formations.filter(f => f.statut === "inactif").length})
            </button>
          </div>
        )}

        {/* Formations Grid/List */}
        {filteredFormations.length > 0 ? (
          viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredFormations.map((formation) => (
                <FormationCard key={formation._id} formation={formation} />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredFormations.map((formation) => (
                <FormationListItem key={formation._id} formation={formation} />
              ))}
            </div>
          )
        ) : userService ? (
          <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-slate-200">
            <div className="bg-slate-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search size={40} className="text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-800">Aucun module trouvé</h3>
            <p className="text-slate-500 mt-2">
              {searchTerm || selectedStatut !== "all" 
                ? "Aucune formation ne correspond à vos critères de recherche."
                : "Votre service ne contient actuellement aucune formation."}
            </p>
            {(searchTerm || selectedStatut !== "all") && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setSelectedStatut("all");
                }}
                className="mt-4 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg font-medium hover:bg-indigo-100 transition-colors"
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default MesFormations;