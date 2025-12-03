import { Navigate } from "react-router-dom";
import { useAuth }from "../context/AuthContext.jsx";

export default function RequireAuth({ children }) {
  const { user, loading } = useAuth();  // get auth state

  if (loading) return <p>Loading...</p>; //handle loading state
  if (!user) return <Navigate to="/login" />; //redirect if not authenticated or logged in

  return children; //render the protected page
}
