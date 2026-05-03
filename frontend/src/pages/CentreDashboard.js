// frontend/src/pages/CentreDashboard.js
import React, { useState, useEffect } from "react";
import {
  Users,
  Send,
  Target,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Activity,
  TrendingUp,
  UserPlus,
  FileSpreadsheet,
  ChevronRight,
  Calendar,
  Award,
  Zap,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import CentreNavigation from "../components/Layout/CentreNavigation";

const CentreDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalApprenants: 0,
    totalDemandes: 0,
    demandesValidees: 0,
    demandesEnAttente: 0,
    nouveauxCeMois: 0,
    apprenantsActifs: 0,
  });
  const [recentApprenants, setRecentApprenants] = useState([]);
  const [recentDemandes, setRecentDemandes] = useState([]);
  const [centreInfo, setCentreInfo] = useState({});

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

  useEffect(() => {
    fetchCentreData();
  }, []);

  const fetchCentreData = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("token");
      const currentUser = JSON.parse(
        localStorage.getItem("currentUser") || "{}",
      );

      const apprenantsRes = await axios.get(`${API_URL}/centre/apprenants`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const apprenants = apprenantsRes.data.data || [];

      let demandes = [];
      try {
        const demandesRes = await axios.get(`${API_URL}/centre/demandes`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        demandes = demandesRes.data.data || [];
      } catch (err) {
        console.log("Route /centre/demandes non disponible");
      }

      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      const apprenantsActifs = apprenants.filter(
        (a) => a.envoyeAdmin === true || a.valideAdmin === true,
      ).length;

      const nouveauxCeMois = apprenants.filter((a) => {
        const createdAt = new Date(a.createdAt);
        return (
          createdAt.getMonth() === currentMonth &&
          createdAt.getFullYear() === currentYear
        );
      }).length;

      const demandesValidees = demandes.filter((d) => d.statut === "traite");
      const demandesEnAttente = demandes.filter(
        (d) => d.statut === "en_attente",
      );

      setStats({
        totalApprenants: apprenants.length,
        totalDemandes: demandes.length,
        demandesValidees: demandesValidees.length,
        demandesEnAttente: demandesEnAttente.length,
        nouveauxCeMois: nouveauxCeMois,
        apprenantsActifs: apprenantsActifs,
      });

      const recentApprenantsData = [...apprenants]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
      setRecentApprenants(recentApprenantsData);

      const recentDemandesData = [...demandes]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 3);
      setRecentDemandes(recentDemandesData);

      setCentreInfo({
        nom:
          currentUser.nomEtablissement ||
          currentUser.nom ||
          "Centre de formation",
        matricule: currentUser.matricule || "",
      });
    } catch (error) {
      console.error("Erreur chargement données:", error);
      setError("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  // Obtenir la date du jour formatée
  const currentDate = new Date();
  const formattedDate = currentDate.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50 flex items-center justify-center">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-500"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Zap size={20} className="text-purple-400 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50">
      <CentreNavigation />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* En-tête avec animation */}
        <div className="mb-8 animate-fadeIn">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold text-gray-800 flex items-center gap-3">
                Tableau de bord
                <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-purple-200 rounded-xl flex items-center justify-center shadow-sm">
                  <Activity size={22} className="text-purple-600" />
                </div>
              </h1>
              <p className="text-gray-500 mt-2 flex items-center gap-2">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                Bienvenue, {centreInfo.nom}
              </p>
              <p className="text-xs text-purple-500 mt-1">
                Matricule: {centreInfo.matricule}
              </p>
            </div>
            <div className="bg-white/80 backdrop-blur-sm rounded-xl px-4 py-2 border border-purple-100 shadow-sm">
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-purple-400" />
                <span className="text-sm text-gray-600">{formattedDate}</span>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-2 animate-shake">
            <AlertCircle size={18} /> {error}
            <button
              onClick={fetchCentreData}
              className="ml-auto text-sm underline hover:no-underline"
            >
              Réessayer
            </button>
          </div>
        )}

        {/* Trois cartes statistiques avec animations */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Carte Apprenants */}
          <div className="group relative bg-white rounded-2xl p-5 shadow-sm border border-purple-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-purple-100 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-200 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Users size={22} className="text-purple-600" />
              </div>
              {stats.nouveauxCeMois > 0 && (
                <span className="text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full flex items-center gap-1 animate-pulse">
                  <TrendingUp size={10} />+{stats.nouveauxCeMois} ce mois
                </span>
              )}
            </div>
            <div>
              <p className="text-3xl font-bold text-gray-800">
                {stats.totalApprenants}
              </p>
              <p className="text-sm text-gray-500 mt-0.5">
                Apprenants inscrits
              </p>
              <div className="mt-3 pt-3 border-t border-purple-50">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-400">Taux d'activation</span>
                  <span className="font-medium text-purple-600">
                    {stats.totalApprenants > 0
                      ? Math.round(
                          (stats.apprenantsActifs / stats.totalApprenants) *
                            100,
                        )
                      : 0}
                    %
                  </span>
                </div>
                <div className="w-full bg-purple-100 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-purple-400 to-purple-600 rounded-full h-1.5 transition-all duration-700 ease-out"
                    style={{
                      width: `${stats.totalApprenants > 0 ? Math.round((stats.apprenantsActifs / stats.totalApprenants) * 100) : 0}%`,
                    }}
                  ></div>
                </div>
              </div>
            </div>
            <button
              onClick={() => navigate("/centre/apprenants")}
              className="mt-4 w-full py-2 text-sm text-purple-600 font-medium bg-purple-50 rounded-xl hover:bg-purple-100 transition-all duration-300 flex items-center justify-center gap-2 group-hover:gap-3"
            >
              Gérer les apprenants
              <ChevronRight
                size={14}
                className="group-hover:translate-x-1 transition-transform"
              />
            </button>
          </div>

          {/* Carte Demandes */}
          <div className="group relative bg-white rounded-2xl p-5 shadow-sm border border-purple-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-amber-50 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-gradient-to-br from-amber-100 to-amber-200 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Send size={22} className="text-amber-600" />
              </div>
              {stats.demandesEnAttente > 0 && (
                <span className="text-xs text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full animate-pulse">
                  {stats.demandesEnAttente} en attente
                </span>
              )}
            </div>
            <div>
              <p className="text-3xl font-bold text-gray-800">
                {stats.totalDemandes}
              </p>
              <p className="text-sm text-gray-500 mt-0.5">Demandes envoyées</p>
              <div className="mt-3 pt-3 border-t border-amber-50">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-400">Taux de validation</span>
                  <span className="font-medium text-emerald-600">
                    {stats.totalDemandes > 0
                      ? Math.round(
                          (stats.demandesValidees / stats.totalDemandes) * 100,
                        )
                      : 0}
                    %
                  </span>
                </div>
                <div className="w-full bg-amber-100 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full h-1.5 transition-all duration-700 ease-out"
                    style={{
                      width: `${stats.totalDemandes > 0 ? Math.round((stats.demandesValidees / stats.totalDemandes) * 100) : 0}%`,
                    }}
                  ></div>
                </div>
              </div>
            </div>
            <button
              onClick={() => navigate("/centre/apprenants")}
              className="mt-4 w-full py-2 text-sm text-amber-600 font-medium bg-amber-50 rounded-xl hover:bg-amber-100 transition-all duration-300 flex items-center justify-center gap-2 group-hover:gap-3"
            >
              Nouvelle demande
              <ChevronRight
                size={14}
                className="group-hover:translate-x-1 transition-transform"
              />
            </button>
          </div>

          {/* Carte Objectif */}
          <div className="group relative bg-gradient-to-br from-purple-50 to-white rounded-2xl p-5 border border-purple-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-purple-200 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-200 to-purple-300 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Target size={22} className="text-purple-700" />
              </div>
              <span className="text-xs text-purple-600 bg-purple-100 px-2.5 py-1 rounded-full">
                2026
              </span>
            </div>
            <div>
              <p className="text-3xl font-bold text-gray-800">200</p>
              <p className="text-sm text-gray-500 mt-0.5">Objectif annuel</p>
              <div className="mt-3 pt-3 border-t border-purple-100">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-400">Progression</span>
                  <span className="font-medium text-purple-600">
                    {Math.min(
                      Math.round((stats.totalApprenants / 200) * 100),
                      100,
                    )}
                    %
                  </span>
                </div>
                <div className="w-full bg-purple-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-purple-400 via-purple-500 to-purple-600 rounded-full h-2 transition-all duration-1000 ease-out"
                    style={{
                      width: `${Math.min(Math.round((stats.totalApprenants / 200) * 100), 100)}%`,
                    }}
                  ></div>
                </div>
                <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                  <Award size={10} className="text-purple-400" />
                  Encore {Math.max(200 - stats.totalApprenants, 0)} apprenants à
                  atteindre
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Derniers apprenants et dernières demandes */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Derniers apprenants inscrits */}
          <div className="bg-white rounded-2xl shadow-sm border border-purple-100 overflow-hidden hover:shadow-md transition-all duration-300">
            <div className="px-5 py-4 border-b border-purple-100 bg-gradient-to-r from-purple-50/50 to-white">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                  <div className="w-7 h-7 bg-purple-100 rounded-lg flex items-center justify-center">
                    <UserPlus size={14} className="text-purple-600" />
                  </div>
                  Derniers apprenants inscrits
                </h3>
                <button
                  onClick={() => navigate("/centre/apprenants")}
                  className="text-xs text-purple-500 hover:text-purple-600 font-medium flex items-center gap-1 transition-colors"
                >
                  Voir tout
                  <ChevronRight size={12} />
                </button>
              </div>
            </div>
            <div className="p-4 space-y-2 max-h-[400px] overflow-y-auto">
              {recentApprenants.length === 0 ? (
                <div className="text-center py-8">
                  <Users size={40} className="mx-auto text-purple-200 mb-3" />
                  <p className="text-sm text-gray-400">
                    Aucun apprenant inscrit
                  </p>
                  <button
                    onClick={() => navigate("/centre/apprenants")}
                    className="mt-3 text-sm text-purple-500 hover:underline font-medium"
                  >
                    + Importer des apprenants
                  </button>
                </div>
              ) : (
                recentApprenants.map((apprenant, index) => (
                  <div
                    key={apprenant._id}
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-purple-50 transition-all duration-200 cursor-pointer group/item"
                    onClick={() => navigate("/centre/apprenants")}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-purple-200 rounded-full flex items-center justify-center shadow-sm group-hover/item:scale-110 transition-transform">
                        <span className="text-sm font-semibold text-purple-700">
                          {apprenant.prenom?.[0]}
                          {apprenant.nom?.[0]}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          {apprenant.prenom} {apprenant.nom}
                        </p>
                        <p className="text-xs text-gray-400">
                          {apprenant.matricule}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400">
                        {new Date(apprenant.createdAt).toLocaleDateString()}
                      </p>
                      <span
                        className={`inline-block px-2 py-0.5 text-[10px] rounded-full mt-1 ${
                          apprenant.envoyeAdmin
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {apprenant.envoyeAdmin ? "✓ Envoyé" : "⏳ Enregistré"}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Dernières demandes */}
          <div className="bg-white rounded-2xl shadow-sm border border-purple-100 overflow-hidden hover:shadow-md transition-all duration-300">
            <div className="px-5 py-4 border-b border-purple-100 bg-gradient-to-r from-purple-50/50 to-white">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                  <div className="w-7 h-7 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Clock size={14} className="text-purple-600" />
                  </div>
                  Dernières demandes
                </h3>
                <button className="text-xs text-purple-500 hover:text-purple-600 font-medium flex items-center gap-1 transition-colors">
                  Voir tout
                  <ChevronRight size={12} />
                </button>
              </div>
            </div>
            <div className="p-4 space-y-2 max-h-[400px] overflow-y-auto">
              {recentDemandes.length === 0 ? (
                <div className="text-center py-8">
                  <Send size={40} className="mx-auto text-purple-200 mb-3" />
                  <p className="text-sm text-gray-400">
                    Aucune demande envoyée
                  </p>
                  <button
                    onClick={() => navigate("/centre/apprenants")}
                    className="mt-3 text-sm text-purple-500 hover:underline font-medium"
                  >
                    + Envoyer une demande
                  </button>
                </div>
              ) : (
                recentDemandes.map((demande) => (
                  <div
                    key={demande._id}
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-purple-50 transition-all duration-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-amber-100 to-amber-200 rounded-xl flex items-center justify-center shadow-sm">
                        <FileSpreadsheet size={16} className="text-amber-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          Demande d'envoi
                        </p>
                        <p className="text-xs text-gray-400">
                          {new Date(demande.createdAt).toLocaleDateString()} •{" "}
                          {demande.apprenantsCount || 0} apprenants
                        </p>
                      </div>
                    </div>
                    <div>
                      {demande.statut === "traite" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-100 text-emerald-700 text-xs rounded-full font-medium">
                          <CheckCircle size={12} /> Validée
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-100 text-amber-700 text-xs rounded-full font-medium">
                          <Clock size={12} /> En attente
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Pied de page avec statistiques rapides */}
        <div className="mt-8 pt-4 border-t border-purple-100">
          <div className="flex flex-wrap justify-between items-center gap-4 text-xs text-gray-400">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                Demandes validées: {stats.demandesValidees}
              </span>
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
                En attente: {stats.demandesEnAttente}
              </span>
            </div>
            <button
              onClick={fetchCentreData}
              className="flex items-center gap-1 hover:text-purple-500 transition-colors"
            >
              <RefreshCw size={12} />
              Actualiser
            </button>
          </div>
        </div>
      </div>

      {/* Styles CSS pour les animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes shake {
          0%,
          100% {
            transform: translateX(0);
          }
          25% {
            transform: translateX(-5px);
          }
          75% {
            transform: translateX(5px);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
        .animate-shake {
          animation: shake 0.3s ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default CentreDashboard;
