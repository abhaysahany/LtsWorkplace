import React, { useContext } from "react";
import { AuthContext } from "../../services/Auth";
import { Navigate, Outlet, useLocation } from "react-router-dom";

export const IsAuthenticated = () => {
  const { staff } = useContext(AuthContext);
  return staff ? <Navigate to="/staff/dashboard" replace /> : <Outlet />;
};
