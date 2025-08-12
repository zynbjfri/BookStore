"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [hasNewQuestion, setHasNewQuestion] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("hasNewQuestion") === "true";
    }
    return false;
  });

  useEffect(() => {
    localStorage.setItem("hasNewQuestion", hasNewQuestion ? "true" : "false");
  }, [hasNewQuestion]);

  return (
    <NotificationContext.Provider value={{ hasNewQuestion, setHasNewQuestion }}>
      {children}
    </NotificationContext.Provider>
  );
}


export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotification must be used within NotificationProvider");
  }
  return context;
}
