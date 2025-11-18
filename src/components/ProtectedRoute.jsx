import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { currentUser } = useAuth();

  if (currentUser === null) {
    // Not logged in → redirect to login
    return <Navigate to="/login" />;
  }

  return children; // Logged in → render page
}
