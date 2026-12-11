import React, { useContext } from "react";
import { AuthContext } from "../../services/Auth";
import { Navigate, useNavigate } from "react-router-dom";

export const AuthMiddleware = ({ children }) => {
  const { staff } = useContext(AuthContext);
  if (!staff) {
    return <Navigate to="/" />;
  }
  return children;
};
