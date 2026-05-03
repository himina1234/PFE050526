// frontend/src/components/Layout/CentreNavigation.js
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  TrendingUp,
  UserCircle,
  Settings,
  LogOut,
  Bell,
  Menu,
  X,
} from "lucide-react";

const CentreNavigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [centreNom, setCentreNom] = useState("Centre de formation");

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}");
    if (currentUser.nom) {
      setCentreNom(currentUser.nom);
    }
  }, []);

  const navigationItems = [
    {
      id: "dashboard",
      label: "Tableau de bord",
      path: "/centre-dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "gestion-apprenants",
      label: "Gestion des apprenants",
      path: "/centre/apprenants",
      icon: Users,
    },
    {
      id: "suivi-apprenants",
      label: "Suivi des apprenants",
      path: "/centre/suivi-apprenants",
      icon: TrendingUp,
    },
    {
      id: "profil",
      label: "Mon profil",
      path: "/centre/profil",
      icon: UserCircle,
    },
    {
      id: "parametres",
      label: "Paramètres",
      path: "/centre/parametres",
      icon: Settings,
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");
    navigate("/login");
  };

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 bg-white rounded-lg shadow-md border border-purple-100"
        >
          {mobileMenuOpen ? (
            <X size={20} className="text-purple-400" />
          ) : (
            <Menu size={20} className="text-purple-400" />
          )}
        </button>
      </div>

      {/* Desktop Navigation */}
      <div className="hidden lg:block bg-white/95 backdrop-blur-md border-b border-purple-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div
              className="flex items-center gap-3 cursor-pointer"
              onClick={() => navigate("/centre-dashboard")}
            >
              <div className="w-10 h-10 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl flex items-center justify-center shadow-sm">
                <span className="text-lg font-bold text-purple-500">CF</span>
              </div>
              <div>
                <h1 className="font-bold text-gray-700">{centreNom}</h1>
                <p className="text-xs text-purple-400">Espace partenaire</p>
              </div>
            </div>

            {/* Navigation items */}
            <div className="flex items-center gap-1">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    navigate(item.path);
                    setMobileMenuOpen(false);
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                    location.pathname === item.path
                      ? "bg-purple-50 text-purple-600 border-b-2 border-purple-300"
                      : "text-gray-500 hover:text-purple-500 hover:bg-purple-50"
                  }`}
                >
                  <item.icon size={18} />
                  {item.label}
                </button>
              ))}
            </div>

            {/* User menu */}
            <div className="flex items-center gap-3">
              <button className="p-2 hover:bg-purple-50 rounded-lg relative transition-colors">
                <Bell
                  size={20}
                  className="text-gray-400 hover:text-purple-400"
                />
              </button>
              <button
                onClick={handleLogout}
                className="p-2 hover:bg-purple-50 rounded-lg transition-colors"
              >
                <LogOut
                  size={20}
                  className="text-gray-400 hover:text-purple-400"
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/50"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="fixed top-0 left-0 w-64 h-full bg-white shadow-xl z-50"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-purple-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl flex items-center justify-center">
                  <span className="text-lg font-bold text-purple-500">CF</span>
                </div>
                <div>
                  <h1 className="font-bold text-gray-700">{centreNom}</h1>
                  <p className="text-xs text-purple-400">Espace partenaire</p>
                </div>
              </div>
            </div>
            <div className="p-4 space-y-2">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    navigate(item.path);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                    location.pathname === item.path
                      ? "bg-purple-50 text-purple-600"
                      : "text-gray-600 hover:bg-purple-50 hover:text-purple-500"
                  }`}
                >
                  <item.icon size={18} />
                  {item.label}
                </button>
              ))}
              <button
                onClick={handleLogout}
                className="w-full px-4 py-2 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 transition-all flex items-center gap-2"
              >
                <LogOut size={18} />
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CentreNavigation;
