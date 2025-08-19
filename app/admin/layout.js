"use client";
import AdminHeader from "@/app/components/ui/Header";
import Sidebar from "@/app/components/ui/Sidebar";
import { SidebarProvider } from "@/app/context/SidebarContext";
import { useEffect, useState } from "react";

export default function AdminPanelLayout({ children }) {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const savedMode = localStorage.getItem("darkMode");
    if (savedMode !== null) {
      setDarkMode(savedMode === "true");
    } else {
      // حالت پیش‌فرض بر اساس ساعت سیستم
      const hour = new Date().getHours();
      setDarkMode(hour >= 19 || hour < 6);
    }
  }, []);
  return (
    <SidebarProvider>
      <div className="layout-wrapper d-flex vh-100">
        <div className="sidebar-wrapper">
          <Sidebar />
        </div>

        <div className="main-content d-flex flex-column flex-grow-1">
          <AdminHeader />
          <div
            className={
              darkMode ? "admin-container dark-mode" : "admin-container"
            }
          >
            <main className="py-4 px-3 px-md-4 px-lg-5 ">{children}</main>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
}
