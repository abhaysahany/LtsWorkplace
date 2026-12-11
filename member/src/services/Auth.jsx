import { createContext, useState } from "react";
import toast from "react-hot-toast";
import { getStaffData } from "../config";

export const AuthContext = createContext();

export const AuthProvide = ({ children }) => {
  const [staff, setStaff] = useState(getStaffData());

  const login = (staff) => {
    setStaff(staff);
  };

  const updateStaff = (updatedData) => {
    setStaff((prevStaff) => {
      const updatedStaff = {
        ...prevStaff,
        data: { ...prevStaff.data, ...updatedData },
      };

      localStorage.setItem("staffData", JSON.stringify(updatedStaff));
      return updatedStaff;
    });
  };

  const logout = () => {
    if (localStorage.getItem("loginTime") !== null) {
      toast.error(
        "Cannot logout while attendance is active. Please punch out first.",
      );
      return;
    }

    localStorage.removeItem("staffData");
    setStaff(null);
  };

  return (
    <AuthContext.Provider value={{ staff, login, logout, updateStaff }}>
      {children}
    </AuthContext.Provider>
  );
};
