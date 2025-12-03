
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext'; // Assuming you have a useAuth hook
// import { roles } from './utils/roles'; // Assuming you have a roles export for clarity

// --- Import Components ---
import Navbar from './components/Navbar.jsx';

// Public Pages
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx'; // NEW
import ForgotPassword from "./pages/ForgotPassword.jsx";

// Layout/Protection
import Dashboard from './pages/Dashboard.jsx'; // This component should contain the main layout/structure
import RequireAuth from './utils/RequireAuth.jsx';

// Dashboard Sub-Pages (Nested)
import DashboardHome from './pages/dashboard/Home.jsx';        // Renamed/Aliased from Home for clarity
import Profile from './pages/dashboard/Profile.jsx';
import Settings from './pages/dashboard/Settings.jsx';
import MyReports from './pages/dashboard/MyReports.jsx';
import SubmitReport from './pages/SubmitReport.jsx';  // NEW
import ReviewPanel from './pages/ReviewPanel.jsx';              // NEW (Assuming root level for now)


// --- 1. Role-Based Access Component (RBAC) ---
// Note: This component logic is used to wrap specific privileged routes.
const RoleBasedRoute = ({ element: Element, allowedRoles }) => {
    const { user } = useAuth();
    
    // Check if the user's role is in the allowed list
    if (allowedRoles && !allowedRoles.includes(user?.role)) {
        // Redirect unauthorized users back to the main dashboard
        return <Navigate to="/dashboard" replace />;
    }
    // If authorized, render the element
    return <Element />;
};


function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <div style={{ padding: '20px' }}> {/* Simple container for page content below the navbar */}
        <Routes>
          {/* 1. PUBLIC ROUTES */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} /> {/* Default route */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} /> {/* NEW: Registration page */}
          <Route path="/forgot-password" element={<ForgotPassword />} />
          

          {/* 2. PROTECTED DASHBOARD ROUTES (RequireAuth Wrapper) */}
          {/* Dashboard now serves as a layout component for nested routes */}
          <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>}>
            
            {/* Nested Dashboard Sub-Routes */}
            <Route index element={<DashboardHome />} /> {/* /dashboard -> DashboardHome */}
            <Route path="profile" element={<Profile />} /> {/* /dashboard/profile */}
            <Route path="my-reports" element={<MyReports />} /> {/* /dashboard/MyReports */}
            <Route path="settings" element={<Settings />} /> {/* /dashboard/settings */}
            
            {/* The root dashboard path is generally named Home */}
            <Route path="home" element={<DashboardHome />} /> {/* /dashboard/home */}
            
          </Route>
          
          {/* 3. PROTECTED STANDALONE ROUTES (RequireAuth + Role Checks) */}

          {/* Submission Form: Accessible by all authenticated users (default role is 'user') */}
          <Route 
            path="/submit" 
            element={<RequireAuth><SubmitReport /></RequireAuth>}
          />

          {/* Review Panel: Only accessible by reviewers and managers */}
          <Route 
            path="/review" 
            element={
              <RequireAuth>
                {/* Use RoleBasedRoute to perform the role check AFTER authentication */}
                <RoleBasedRoute element={ReviewPanel} allowedRoles={['reviewer', 'manager']} />
              </RequireAuth>
            }
          />
          
          {/* 4. CATCH-ALL (404) */}
          <Route path="*" element={<h2>404 Not Found</h2>} />

        </Routes> 
      </div>
    </BrowserRouter>
  );
}

export default App
