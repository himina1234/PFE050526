// src/components/Layout/SidebarCentre.js - Version avec menu simplifié
import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  User,
  Settings,
  LogOut,
  LayoutGrid,
  ChevronDown,
  Mail,
  ShieldCheck,
  Zap,
  TrendingUp,
  Users,
  Building2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Upload,
} from "lucide-react";

const SidebarCentre = ({ isOpen = true, onToggle }) => {
  const [showProfile, setShowProfile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(isOpen);
  const [userInfo, setUserInfo] = useState({
    nomEtablissement: "",
    matricule: "",
    email: "",
    role: "centre",
    avatar: null,
  });
  const [imageError, setImageError] = useState(false);
  const navigate = useNavigate();

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
  const BASE_URL = "http://localhost:5000";

  const getFullAvatarUrl = (avatar) => {
    if (!avatar) return null;
    if (avatar.startsWith("http")) return avatar;
    if (avatar.startsWith("/uploads/")) return `${BASE_URL}${avatar}`;
    return `${BASE_URL}/uploads/avatars/${avatar}`;
  };

  useEffect(() => {
    const loadUserInfo = async () => {
      try {
        const token = localStorage.getItem("token");
        if (token) {
          const response = await axios.get(`${API_URL}/users/profile`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (response.data.success) {
            const user = response.data.data;
            setUserInfo({
              nomEtablissement: user.nomEtablissement || user.nom || "Centre",
              matricule: user.matricule || "",
              email: user.email || "",
              role: "centre",
              avatar: getFullAvatarUrl(user.avatar),
            });
          }
        } else {
          const savedUser = localStorage.getItem("currentUser");
          if (savedUser) {
            const user = JSON.parse(savedUser);
            setUserInfo((prev) => ({
              ...prev,
              ...user,
              avatar: getFullAvatarUrl(user.avatar),
            }));
          }
        }
      } catch (error) {
        console.error("Erreur:", error);
      }
    };
    loadUserInfo();
  }, []);

  const handleToggleSidebar = () => {
    const newState = !sidebarOpen;
    setSidebarOpen(newState);
    if (onToggle) onToggle(newState);
    localStorage.setItem("sidebarOpen", newState);
  };

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    localStorage.removeItem("token");
    navigate("/login");
  };

  const displayName = userInfo.nomEtablissement || "Centre";
  const userInitial = displayName.charAt(0).toUpperCase();

  // 📋 MENU CENTRE SIMPLIFIÉ
  const centreMenu = [
    { path: "/centre-dashboard", name: "Tableau de bord", icon: LayoutGrid },
    {
      path: "/centre/apprenants",
      name: "Gestion des apprenants",
      icon: Upload,
      description: "Importer & gérer",
    },
    {
      path: "/centre/suivi",
      name: "Suivi des apprenants",
      icon: ClipboardList,
      description: "Évaluations & Remarques",
    },
    { path: "/profile", name: "Mon Profil", icon: User },
    { path: "/settings", name: "Paramètres", icon: Settings },
  ];

  return (
    <>
      <button
        onClick={handleToggleSidebar}
        className="fixed top-20 left-0 z-50 bg-white border border-gray-200 rounded-r-xl p-1.5 shadow-md hover:bg-gray-50 transition-all duration-300"
        style={{ left: sidebarOpen ? "248px" : "72px" }}
      >
        {sidebarOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
      </button>

      <aside
        className={`bg-gradient-to-b from-purple-50 to-white shadow-xl flex flex-col border-r border-purple-200 transition-all duration-300 relative ${sidebarOpen ? "w-64" : "w-20"}`}
      >
        {/* Logo Centre */}
        <div
          className={`p-6 pb-4 border-b border-purple-200 ${!sidebarOpen ? "flex justify-center" : ""}`}
        >
          <div className="flex items-center gap-3">
            {sidebarOpen ? (
              <>
                <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center">
                  <Building2 size={20} className="text-white" />
                </div>
                <div className="flex flex-col">
                  <span className="font-black text-sm text-purple-900">
                    ESPACE
                  </span>
                  <span className="text-[9px] uppercase font-bold text-purple-600">
                    Centre
                  </span>
                </div>
              </>
            ) : (
              <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center">
                <Building2 size={20} className="text-white" />
              </div>
            )}
          </div>
        </div>

        {/* User Profile Card */}
        <div className="p-4 border-b border-purple-200">
          <div className="bg-white rounded-xl p-3 border border-purple-200 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="relative shrink-0">
                {userInfo.avatar && !imageError ? (
                  <img
                    src={userInfo.avatar}
                    alt={displayName}
                    className="w-10 h-10 rounded-full object-cover border-2 border-purple-500"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-700 rounded-full flex items-center justify-center text-white text-lg shadow-md">
                    {userInitial}
                  </div>
                )}
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white"></div>
              </div>

              {sidebarOpen && (
                <>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm text-gray-800 truncate">
                      {displayName}
                    </h3>
                    <p className="text-[10px] text-gray-500 truncate">
                      {userInfo.matricule}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowProfile(!showProfile)}
                    className="p-1 hover:bg-gray-100 rounded-lg"
                  >
                    <ChevronDown
                      size={14}
                      className={`transition-transform ${showProfile ? "rotate-180" : ""}`}
                    />
                  </button>
                </>
              )}
            </div>

            {showProfile && sidebarOpen && (
              <div className="mt-3 space-y-2 pt-3 border-t border-purple-100">
                <div className="flex items-center gap-2 text-[11px]">
                  <Mail size={12} className="text-purple-600" />
                  <span className="truncate text-gray-600">
                    {userInfo.email}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px]">
                  <ShieldCheck size={12} className="text-purple-600" />
                  <span className="capitalize text-gray-600">
                    Centre de Formation
                  </span>
                </div>
                <button
                  onClick={() => navigate("/profile")}
                  className="mt-2 w-full text-center text-xs font-semibold text-purple-600 hover:underline"
                >
                  Voir mon profil →
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Centre */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {centreMenu.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `
                  group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                  ${!sidebarOpen ? "justify-center" : ""}
                  ${
                    isActive
                      ? "bg-purple-600 text-white shadow-md"
                      : "text-gray-700 hover:bg-purple-50 hover:text-purple-600"
                  }
                `}
              >
                <Icon size={18} />
                {sidebarOpen && (
                  <div className="flex-1">
                    <span className="block">{item.name}</span>
                    {item.description && (
                      <span className="text-[10px] text-gray-400 group-hover:text-purple-400">
                        {item.description}
                      </span>
                    )}
                  </div>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-purple-200">
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-red-50 hover:text-red-600 transition-all ${!sidebarOpen ? "justify-center" : ""}`}
          >
            <LogOut size={18} />
            {sidebarOpen && <span>Déconnexion</span>}
          </button>

          {sidebarOpen && (
            <div className="mt-4 text-center">
              <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-[10px] font-medium">
                <Zap size={10} />
                <span>Centre</span>
              </div>
              <p className="text-[9px] text-gray-500 mt-3">
                © 2026 Algérie Poste
              </p>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default SidebarCentre;
