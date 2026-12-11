import { createContext, useState } from "react";
import { userdata } from "../config";

export const AuthContext = createContext();

export const AuthProvide = ({ children }) => {
  const [user, setUser] = useState(userdata);

  const login = (user) => {
    setUser(user);
  };

  const updateUser = (updatedData) => {
    setUser((prevUser) => {
      const updatedUser = {
        ...prevUser,
        data: { ...prevUser.data, ...updatedData },
      };

      localStorage.setItem("userData", JSON.stringify(updatedUser));
      return updatedUser;
    });
  };

  const logout = () => {
    localStorage.removeItem("userData");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};
