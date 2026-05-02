// Dashboard.js - Version avec header jaune clair
import React, { useState, useEffect } from "react";
import {
  Users,
  GraduationCap,
  BookOpen,
  Crown,
  TrendingUp,
  Calendar,
  Activity,
  Award,
  UserPlus,
  FileText,
  Settings,
  Bell,
  ChevronRight,
  Clock,
  CheckCircle,
  AlertCircle,
  Download,
  RefreshCw,
  MoreVertical,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Zap,
  Shield,
  Target,
  BarChart3,
  PieChart,
  Mail,
  Phone,
  MapPin,
  Globe,
  Database,
  Cloud,
  Server,
  UserCheck,
  UserX,
  Star,
  DollarSign,
  Eye,
  Key,
  Trash2,
  Building2,
  Mail as MailIcon,
  CreditCard,
  Laptop,
  Shield as ShieldIcon,
  Inbox,
} from "lucide-react";
import LoadingSpinner from "../components/Common/LoadingSpinner";
import axios from "axios";

const Dashboard = () => {
  const [users, setUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [demandes, setDemandes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [stats, setStats] = useState({
    totalUsers: 0,
    apprenants: 0,
    formateurs: 0,
    admins: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    newThisMonth: 0,
    newThisWeek: 0,
    servicesCount: 0,
  });

  const [recentUsers, setRecentUsers] = useState([]);

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

  const getAuthToken = () => {
    return localStorage.getItem("token");
  };

  // Mettre à jour l'heure chaque seconde
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    loadUsers();
    loadServices();
    loadDemandes();
  }, []);

  const loadUsers = async () => {
    setIsLoading(true);
    setError(null);

    const token = getAuthToken();
    if (!token) {
      setError("Vous devez être connecté");
      setIsLoading(false);
      return;
    }

    try {
      const response = await axios.get(`${API_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        const usersData = response.data.data;
        setUsers(usersData);
        calculateStats(usersData);

        const recent = [...usersData]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 10);
        setRecentUsers(recent);
      } else {
        throw new Error(response.data.message || "Erreur de chargement");
      }
    } catch (err) {
      console.error("Erreur chargement:", err);
      setError(err.response?.data?.message || err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const loadServices = async () => {
    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_URL}/services`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.success) {
        setServices(response.data.data);
        setStats((prev) => ({
          ...prev,
          servicesCount: response.data.data.length,
        }));
      }
    } catch (error) {
      console.error("Erreur chargement services:", error);
    }
  };

  const loadDemandes = async () => {
    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_URL}/admin/demandes-envoi`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.success) {
        setDemandes(
          response.data.data.filter((d) => d.statut === "en_attente"),
        );
      }
    } catch (error) {
      console.error("Erreur chargement demandes:", error);
    }
  };

  const calculateStats = (usersData) => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const currentWeekStart = new Date(now);
    currentWeekStart.setDate(now.getDate() - now.getDay());

    const apprenants = usersData.filter((u) => u.role === "apprenant").length;
    const formateurs = usersData.filter((u) => u.role === "formateur").length;
    const admins = usersData.filter((u) => u.role === "admin").length;
    const activeUsers = usersData.filter(
      (u) => u.status === "active" || u.isActive === true,
    ).length;
    const inactiveUsers = usersData.filter(
      (u) => u.status === "inactive" || u.isActive === false,
    ).length;

    const newThisMonth = usersData.filter((u) => {
      const createdAt = new Date(u.createdAt);
      return (
        createdAt.getMonth() === currentMonth &&
        createdAt.getFullYear() === currentYear
      );
    }).length;

    const newThisWeek = usersData.filter((u) => {
      const createdAt = new Date(u.createdAt);
      return createdAt >= currentWeekStart;
    }).length;

    setStats((prev) => ({
      ...prev,
      totalUsers: usersData.length,
      apprenants: apprenants,
      formateurs: formateurs,
      admins: admins,
      activeUsers: activeUsers,
      inactiveUsers: inactiveUsers,
      newThisMonth: newThisMonth,
      newThisWeek: newThisWeek,
    }));
  };

  const apprenantRate =
    stats.totalUsers > 0
      ? Math.round((stats.apprenants / stats.totalUsers) * 100)
      : 0;
  const formateurRate =
    stats.totalUsers > 0
      ? Math.round((stats.formateurs / stats.totalUsers) * 100)
      : 0;

  const statsCards = [
    {
      title: "Total Utilisateurs",
      value: stats.totalUsers,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
      gradient: "from-blue-500 to-blue-600",
    },
    {
      title: "Apprenants",
      value: stats.apprenants,
      icon: GraduationCap,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      gradient: "from-emerald-500 to-emerald-600",
    },
    {
      title: "Formateurs",
      value: stats.formateurs,
      icon: BookOpen,
      color: "text-orange-600",
      bg: "bg-orange-50",
      gradient: "from-orange-500 to-orange-600",
    },
    {
      title: "Services",
      value: stats.servicesCount,
      icon: Building2,
      color: "text-purple-600",
      bg: "bg-purple-50",
      gradient: "from-purple-500 to-purple-600",
    },
  ];

  const getRoleBadge = (role) => {
    const badges = {
      admin: {
        label: "Admin",
        color: "bg-purple-100 text-purple-700",
        icon: Crown,
      },
      formateur: {
        label: "Formateur",
        color: "bg-orange-100 text-orange-700",
        icon: BookOpen,
      },
      apprenant: {
        label: "Apprenant",
        color: "bg-emerald-100 text-emerald-700",
        icon: GraduationCap,
      },
      user: {
        label: "Apprenant",
        color: "bg-emerald-100 text-emerald-700",
        icon: GraduationCap,
      },
    };
    return badges[role] || badges.apprenant;
  };

  if (isLoading) return <LoadingSpinner />;

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="bg-white rounded-2xl p-8 shadow-xl text-center">
          <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-800 mb-2">
            Erreur de chargement
          </h2>
          <p className="text-slate-500">{error}</p>
          <button
            onClick={loadUsers}
            className="mt-4 px-4 py-2 bg-[#FFC107] text-gray-900 rounded-xl hover:opacity-80"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  // Formater l'heure
  const formattedTime = currentTime.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const formattedDate = currentTime.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 p-6 lg:p-8 space-y-8">
        {/* --- TOP HEADER / WELCOME SECTION AVEC FOND #FFFBEB --- */}
        <div
          className="relative overflow-hidden rounded-3xl shadow-xl"
          style={{ backgroundColor: "#FFFBEB" }}
        >
          <div className="absolute top-0 right-0 -mr-32 -mt-32 w-96 h-96 bg-[#FFE082]/30 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 -ml-32 -mb-32 w-96 h-96 bg-[#FFC107]/20 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent rotate-45"></div>

          <div className="relative z-10 p-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <h1 className="text-2xl lg:text-3xl font-bold text-gray-800 flex items-center gap-2">
                  Bonjour Administrateur
                  <Sparkles className="text-[#FFC107]" size={24} />
                </h1>
                <p className="text-gray-600 flex items-center gap-2 mt-1">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                  Bienvenue sur votre espace de gestion • Algérie Poste Learning
                </p>
              </div>

              <div className="flex items-center gap-4">
                {/* Date et Heure */}
                <div className="flex items-center gap-3 bg-white/60 backdrop-blur-md px-5 py-3 rounded-2xl border border-[#FFE082]">
                  <div className="text-center">
                    <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">
                      Date
                    </p>
                    <p className="text-sm font-bold text-gray-700">
                      {formattedDate}
                    </p>
                  </div>
                  <div className="w-px h-8 bg-gray-300"></div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">
                      Heure
                    </p>
                    <p className="text-sm font-bold text-gray-700">
                      {formattedTime}
                    </p>
                  </div>
                </div>

                {/* Bouton Demandes (fichiers Excel envoyés) */}
                <button
                  onClick={() => (window.location.href = "/admin/demandes")}
                  className="relative p-3 bg-white/60 backdrop-blur-md rounded-2xl hover:bg-white/80 transition-all border border-[#FFE082]"
                >
                  <Inbox size={20} className="text-gray-700" />
                  {demandes.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {demandes.length}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* --- STATS CARDS (4 cartes) --- */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {statsCards.map((stat, index) => (
            <div
              key={index}
              className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden"
            >
              <div
                className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${stat.gradient} opacity-5 rounded-full blur-2xl group-hover:opacity-10 transition-opacity`}
              ></div>
              <div className="relative p-6">
                <div
                  className={`p-3 rounded-xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform duration-300 mb-4`}
                >
                  <stat.icon size={24} />
                </div>
                <div>
                  <p className="text-3xl font-black text-slate-800 tracking-tight">
                    {stat.value}
                  </p>
                  <p className="text-slate-500 font-medium text-sm mt-1">
                    {stat.title}
                  </p>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Répartition</span>
                    <span className="font-semibold text-slate-700">
                      {stat.title === "Apprenants"
                        ? `${apprenantRate}%`
                        : stat.title === "Formateurs"
                          ? `${formateurRate}%`
                          : stat.title === "Services"
                            ? `${Math.round((stat.value / (stats.servicesCount || 1)) * 100)}%`
                            : "100%"}
                    </span>
                  </div>
                  <div className="mt-2 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${stat.gradient} transition-all duration-500`}
                      style={{
                        width:
                          stat.title === "Apprenants"
                            ? `${apprenantRate}%`
                            : stat.title === "Formateurs"
                              ? `${formateurRate}%`
                              : stat.title === "Services"
                                ? "100%"
                                : "100%",
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* --- SECTION CENTRALE: RÉPARTITION + NOUVEAUX UTILISATEURS --- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Graphique de répartition des utilisateurs */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <BarChart3 size={22} className="text-emerald-500" />
                  Répartition des utilisateurs
                </h2>
                <p className="text-slate-400 text-sm mt-1">
                  Visualisation des effectifs par rôle
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
                  {stats.newThisWeek} nouveaux cette semaine
                </span>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row items-center gap-8">
              <div className="relative w-48 h-48">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="10"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="10"
                    strokeDasharray={`${(stats.apprenants / (stats.totalUsers || 1)) * 283} 283`}
                    strokeLinecap="round"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="#f97316"
                    strokeWidth="10"
                    strokeDasharray={`${(stats.formateurs / (stats.totalUsers || 1)) * 283} 283`}
                    strokeDashoffset={`-${(stats.apprenants / (stats.totalUsers || 1)) * 283}`}
                    strokeLinecap="round"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="#a855f7"
                    strokeWidth="10"
                    strokeDasharray={`${(stats.admins / (stats.totalUsers || 1)) * 283} 283`}
                    strokeDashoffset={`-${((stats.apprenants + stats.formateurs) / (stats.totalUsers || 1)) * 283}`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-2xl font-black text-slate-800">
                      {stats.totalUsers}
                    </p>
                    <p className="text-xs text-slate-400">Total</p>
                  </div>
                </div>
              </div>

              <div className="flex-1 space-y-3">
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
                    <span className="text-sm font-medium text-slate-700">
                      Apprenants
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-lg font-bold text-slate-800">
                      {stats.apprenants}
                    </span>
                    <span className="text-xs text-emerald-600 font-semibold">
                      {apprenantRate}%
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 bg-orange-500 rounded-full"></span>
                    <span className="text-sm font-medium text-slate-700">
                      Formateurs
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-lg font-bold text-slate-800">
                      {stats.formateurs}
                    </span>
                    <span className="text-xs text-emerald-600 font-semibold">
                      {formateurRate}%
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 bg-purple-500 rounded-full"></span>
                    <span className="text-sm font-medium text-slate-700">
                      Administrateurs
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-lg font-bold text-slate-800">
                      {stats.admins}
                    </span>
                    <span className="text-xs text-slate-500 font-semibold">
                      {stats.totalUsers > 0
                        ? Math.round((stats.admins / stats.totalUsers) * 100)
                        : 0}
                      %
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Nouveaux utilisateurs */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <Bell size={20} className="text-orange-500" />
                    Nouveaux utilisateurs
                  </h2>
                  <p className="text-slate-400 text-sm mt-1">
                    Dernières inscriptions
                  </p>
                </div>
                <span className="bg-emerald-50 text-emerald-600 text-xs font-bold px-3 py-1 rounded-full">
                  +{stats.newThisMonth} ce mois
                </span>
              </div>
            </div>
            <div className="p-6 space-y-4 max-h-[400px] overflow-y-auto">
              {recentUsers.length > 0 ? (
                recentUsers.map((user, i) => {
                  const RoleIcon = getRoleBadge(user.role).icon;
                  return (
                    <div
                      key={i}
                      className="group p-3 rounded-xl hover:bg-slate-50 transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`p-2 rounded-lg ${getRoleBadge(user.role).color}`}
                        >
                          <RoleIcon size={16} />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-slate-800">
                            {user.prenom} {user.nom}
                          </p>
                          <p className="text-xs text-slate-400">{user.email}</p>
                        </div>
                        <div className="text-right">
                          <span
                            className={`text-xs px-2 py-1 rounded-full ${getRoleBadge(user.role).color}`}
                          >
                            {getRoleBadge(user.role).label}
                          </span>
                          <p className="text-[10px] text-slate-400 mt-1">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8">
                  <Users size={40} className="mx-auto text-slate-300 mb-3" />
                  <p className="text-slate-400">Aucun utilisateur récent</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
