import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

// Context Providers
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { useAuth } from './hooks/useAuth';

// Layouts
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import RecipeList from './pages/RecipeList';
import RecipeDetail from './pages/RecipeDetail';
import CreateRecipe from './pages/CreateRecipe';
import EditRecipe from './pages/EditRecipe';
import Profile from './pages/Profile';
import Favorites from './pages/Favorites';
import MealPlanner from './pages/MealPlanner';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';

// Protected Route Wrapper
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
}

// Redirect if already authenticated
function PublicAuthRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (user) return <Navigate to="/" />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Auth Routes wrapped in AuthLayout */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={
          <PublicAuthRoute><Login onLogin={() => { }} /></PublicAuthRoute>
        } />
        <Route path="/register" element={
          <PublicAuthRoute><Register onLogin={() => { }} /></PublicAuthRoute>
        } />
        <Route path="/signup" element={<Navigate to="/register" />} />
      </Route>

      {/* Main Pages wrapped in MainLayout */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home user={null} />} />
        <Route path="/recipes" element={<RecipeList user={null} />} />
        <Route path="/categories" element={<Home user={null} />} />
        <Route path="/recipe/:id" element={<RecipeDetail user={null} />} />

        {/* Protected Routes */}
        <Route path="/create" element={<ProtectedRoute><CreateRecipe user={null} /></ProtectedRoute>} />
        <Route path="/edit/:id" element={<ProtectedRoute><EditRecipe user={null} /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile user={null} /></ProtectedRoute>} />
        <Route path="/favorites" element={<ProtectedRoute><Favorites user={null} /></ProtectedRoute>} />
        <Route path="/meal-planner" element={<ProtectedRoute><MealPlanner user={null} /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard user={null} /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><Settings user={null} /></ProtectedRoute>} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <AppRoutes />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
