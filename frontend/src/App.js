// App.js - Version simplifiée (sans formateurType)
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { UserProvider } from "./components/context/UserContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import UsersManagement from "./pages/UsersManagement";
import Profile from "./pages/Profile";
import Layout from "./components/Layout/Layout";
import ApprenantDashboard from "./pages/ApprenantDashboard";
import FormateurDashboard from "./pages/FormateurDashboard";
import CentreDashboard from "./pages/CentreDashboard";
import GestionApprenants from "./pages/GestionApprenants";
import ServiceManagement from "./pages/ServiceManagement";
import FormationManagement from "./pages/FormationManagement";
import GestionAffectations from "./pages/GestionAffectations";
import Statistiques from "./pages/Statistiques";
import Chat from "./pages/Chat";
import LandingPage from "./pages/LandingPage";
import ApprenantMesFormations from "./pages/ApprenantMonService";
import ApprenantPlanning from "./pages/ApprenantPlanning";
import FormateurAPCahierSuivi from "./pages/FormateurAPCahierSuivi";
import FormateurMesApprenants from "./pages/FormateurMesApprenants";
import ApprenantBlocNotes from "./pages/ApprenantBlocNotes";
import MesFormations from "./pages/MesFormations";
import GestionContenuFormation from "./pages/GestionContenuFormation";
import ApprenantFormationContenu from "./pages/ApprenantFormationContenu";
import FormateurEvaluations from "./pages/FormateurEvaluations";
import ValidateAccount from "./pages/ValidateAccount";
import AdminDemandes from "./pages/AdminDemandes";
// IMPORT des pages d'exercices
import ExerciceInteractiveInterface from "./pages/ApprenantExerciceInterface";
import ApprenantExerciceInterface from "./pages/ApprenantExerciceInterface";

// ✅ Récupérer l'utilisateur connecté
const getUser = () => {
  const currentUser = localStorage.getItem("currentUser");
  if (!currentUser) return null;
  try {
    return JSON.parse(currentUser);
  } catch (error) {
    return null;
  }
};

// ✅ Route protégée pour ADMIN
const AdminRoute = ({ children }) => {
  const user = getUser();
  if (!user) return <Navigate to="/login" />;
  if (user.role === "admin") return children;
  if (user.role === "formateur") return <Navigate to="/formateur" />;
  if (user.role === "apprenant") return <Navigate to="/apprenant" />;
  if (user.role === "centre") return <Navigate to="/centre-dashboard" />;
  return <Navigate to="/login" />;
};

// ✅ Route protégée pour APPRENANT
const ApprenantRoute = ({ children }) => {
  const user = getUser();
  if (!user) return <Navigate to="/login" />;
  if (user.role === "apprenant") return children;
  if (user.role === "admin") return <Navigate to="/dashboard" />;
  if (user.role === "formateur") return <Navigate to="/formateur" />;
  if (user.role === "centre") return <Navigate to="/centre-dashboard" />;
  return <Navigate to="/login" />;
};

// ✅ Route protégée pour FORMATEUR
const FormateurRoute = ({ children }) => {
  const user = getUser();
  if (!user) return <Navigate to="/login" />;
  if (user.role === "formateur") return children;
  if (user.role === "admin") return <Navigate to="/dashboard" />;
  if (user.role === "apprenant") return <Navigate to="/apprenant" />;
  if (user.role === "centre") return <Navigate to="/centre-dashboard" />;
  return <Navigate to="/login" />;
};

// ✅ Route protégée pour CENTRE DE FORMATION
const CentreRoute = ({ children }) => {
  const user = getUser();
  if (!user) return <Navigate to="/login" />;
  if (user.role === "centre") return children;
  if (user.role === "admin") return <Navigate to="/dashboard" />;
  if (user.role === "formateur") return <Navigate to="/formateur" />;
  if (user.role === "apprenant") return <Navigate to="/apprenant" />;
  return <Navigate to="/login" />;
};

// ✅ Route pour tous les utilisateurs connectés
const UserRoute = ({ children }) => {
  const user = getUser();
  if (!user) return <Navigate to="/login" />;
  return children;
};

function App() {
  return (
    <UserProvider>
      <BrowserRouter>
        <Routes>
          {/* Pages publiques */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/accueil" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/validate-account" element={<ValidateAccount />} />

          {/* Routes Administrateur */}
          <Route
            path="/dashboard"
            element={
              <AdminRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </AdminRoute>
            }
          />
          <Route
            path="/formations"
            element={
              <AdminRoute>
                <Layout>
                  <FormationManagement />
                </Layout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/Affectations"
            element={
              <AdminRoute>
                <Layout>
                  <GestionAffectations />
                </Layout>
              </AdminRoute>
            }
          />

          <Route
            path="/users"
            element={
              <AdminRoute>
                <Layout>
                  <UsersManagement />
                </Layout>
              </AdminRoute>
            }
          />
          <Route
            path="/services"
            element={
              <AdminRoute>
                <Layout>
                  <ServiceManagement />
                </Layout>
              </AdminRoute>
            }
          />
          <Route
            path="/statistiques"
            element={
              <AdminRoute>
                <Layout>
                  <Statistiques />
                </Layout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/demandes"
            element={
              <AdminRoute>
                <Layout>
                  <AdminDemandes />
                </Layout>
              </AdminRoute>
            }
          />

          {/* Routes Apprenant */}
          <Route
            path="/apprenant"
            element={
              <ApprenantRoute>
                <Layout>
                  <ApprenantDashboard />
                </Layout>
              </ApprenantRoute>
            }
          />
          <Route
            path="/apprenant/mes-formations"
            element={
              <ApprenantRoute>
                <Layout>
                  <ApprenantMesFormations />
                </Layout>
              </ApprenantRoute>
            }
          />
          <Route
            path="/apprenant/planning"
            element={
              <ApprenantRoute>
                <Layout>
                  <ApprenantPlanning />
                </Layout>
              </ApprenantRoute>
            }
          />
          <Route
            path="/FormateurAP/cahier-suivi"
            element={
              <UserRoute allowedRoles={["formateur", "formateur-etab"]}>
                <Layout>
                  <FormateurAPCahierSuivi />
                </Layout>
              </UserRoute>
            }
          />

          <Route
            path="/apprenant/bloc-notes"
            element={
              <UserRoute allowedRoles={["user", "apprenant"]}>
                <Layout>
                  <ApprenantBlocNotes />
                </Layout>
              </UserRoute>
            }
          />

          {/* Routes Formateur */}
          <Route
            path="/formateur"
            element={
              <FormateurRoute>
                <Layout>
                  <FormateurDashboard />
                </Layout>
              </FormateurRoute>
            }
          />
          <Route
            path="/mes-formations"
            element={
              <UserRoute allowedRoles={["formateur"]}>
                <Layout>
                  <MesFormations />
                </Layout>
              </UserRoute>
            }
          />
          <Route
            path="/formations/:formationId/contenu"
            element={
              <UserRoute
                allowedRoles={["formateur", "admin", "formateur-etab"]}
              >
                <Layout>
                  <GestionContenuFormation />
                </Layout>
              </UserRoute>
            }
          />
          {/* Route pour le contenu de formation côté apprenant */}
          <Route
            path="/apprenant/formation/:formationId"
            element={
              <UserRoute allowedRoles={["user", "apprenant"]}>
                <Layout>
                  <ApprenantFormationContenu />
                </Layout>
              </UserRoute>
            }
          />
          {/* Route pour l'interface interactive des exercices (côté apprenant) */}
          <Route
            path="/apprenant/formation/:formationId/activite/:activiteId/exercice/:exerciceId"
            element={
              <UserRoute allowedRoles={["user", "apprenant"]}>
                <Layout>
                  <ApprenantExerciceInterface />
                </Layout>
              </UserRoute>
            }
          />

          <Route
            path="/evaluations"
            element={
              <UserRoute allowedRoles={["formateur"]}>
                <Layout>
                  <FormateurEvaluations />
                </Layout>
              </UserRoute>
            }
          />

          {/* Route pour l'interface interactive des exercices (côté formateur - visualisation/aperçu) */}
          <Route
            path="/formations/:formationId/activites/:activiteId/exercices/:exerciceId/pratique"
            element={
              <UserRoute
                allowedRoles={["formateur", "admin", "formateur-etab"]}
              >
                <Layout>
                  <ExerciceInteractiveInterface />
                </Layout>
              </UserRoute>
            }
          />

          {/* Route pour visualiser un exercice (lecture seule côté formateur) */}
          <Route
            path="/formations/:formationId/activites/:activiteId/exercices/:exerciceId/visualiser"
            element={
              <UserRoute
                allowedRoles={["formateur", "admin", "formateur-etab"]}
              >
                <Layout>
                  <ExerciceInteractiveInterface />
                </Layout>
              </UserRoute>
            }
          />

          <Route
            path="/formateur/mes-apprenants"
            element={
              <UserRoute allowedRoles={["formateur"]}>
                <Layout>
                  <FormateurMesApprenants />
                </Layout>
              </UserRoute>
            }
          />

          {/* Routes Centre de Formation */}
          <Route
            path="/centre-dashboard"
            element={
              <CentreRoute>
                <CentreDashboard />
              </CentreRoute>
            }
          />
          <Route
            path="/centre/apprenants"
            element={
              <CentreRoute>
                <GestionApprenants />
              </CentreRoute>
            }
          />

          {/* Routes communes à tous les utilisateurs connectés */}
          <Route
            path="/profile"
            element={
              <UserRoute>
                <Layout>
                  <Profile />
                </Layout>
              </UserRoute>
            }
          />
          <Route
            path="/chat"
            element={
              <UserRoute>
                <Chat />
              </UserRoute>
            }
          />

          {/* Redirection par défaut */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </UserProvider>
  );
}

export default App;
