"use client";
import { createContext, useContext, useState, useEffect } from "react";

const DarkModeContext = createContext();

export const DarkModeProvider = ({ children }) => {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const savedMode = localStorage.getItem("darkMode");
    const savedDate = localStorage.getItem("manualChangeDate");
    const today = new Date().toISOString().split("T")[0]; 
    let mode;
    if (savedMode !== null && savedDate === today) {
      mode = savedMode === "true";
    } else {
      const hour = new Date().getHours();
      mode = hour >= 19 || hour < 6;
    }
    setDarkMode(mode);
    document.body.classList.toggle("dark-mode", mode);
    document.querySelectorAll(".admin-container").forEach((el) =>
      el.classList.toggle("dark-mode", mode)
    );
  }, []);

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const newMode = !prev;
      const today = new Date().toISOString().split("T")[0];
      localStorage.setItem("darkMode", newMode);
      localStorage.setItem("manualChangeDate", today); 
      document.body.classList.toggle("dark-mode", newMode);
      document.querySelectorAll(".admin-container").forEach((el) =>
        el.classList.toggle("dark-mode", newMode)
      );

      return newMode;
    });
  };

  return (
    <DarkModeContext.Provider value={{ darkMode, toggleDarkMode }}>
      {children}
    </DarkModeContext.Provider>
  );
};

export const useDarkMode = () => useContext(DarkModeContext);
