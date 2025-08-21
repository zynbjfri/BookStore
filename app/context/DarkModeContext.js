"use client";
import { createContext, useContext, useState, useEffect } from "react";

const DarkModeContext = createContext();

export const DarkModeProvider = ({ children }) => {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("darkMode") === "true";
    setDarkMode(saved);

    // هم body و هم admin-container ها
    document.body.classList.toggle("dark-mode", saved);
    document.querySelectorAll(".admin-container").forEach((el) =>
      el.classList.toggle("dark-mode", saved)
    );
  }, []);

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const newMode = !prev;
      localStorage.setItem("darkMode", newMode);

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
