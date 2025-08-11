"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  FaPowerOff,
  FaBars,
  FaAngleDoubleRight,
  FaAngleDoubleLeft,
  FaSun,
  FaMoon,
  FaHome,
} from "react-icons/fa";
import { useSidebar } from "@/app/context/SidebarContext";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Navbar } from "react-bootstrap";
import { signOut } from "next-auth/react";
import NotificationBell from "@/app/components/ui/NotificationBell";
import { useNotification } from "@/app/context/NotificationContext";

const Header = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const pathname = usePathname();
  const { toggleSidebar, toggleMini, sidebarMini } = useSidebar();
  const isAdmin = pathname.startsWith("/admin");
  const dashboardHref = isAdmin ? "/admin" : "/user";
  const { hasNewQuestion, setHasNewQuestion } = useNotification();
  const timeoutRef = useRef(null);

  useEffect(() => {
    const savedMode = localStorage.getItem("darkMode");
    if (savedMode === "true") {
      document.body.classList.add("dark-mode");
      setDarkMode(true);
    }
  }, []);

  const toggleMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem("darkMode", newMode.toString());
    if (newMode) document.body.classList.add("dark-mode");
    else document.body.classList.remove("dark-mode");
  };

  const handleLogout = () => {
    signOut({ callbackUrl: "/" });
  };

  const handleNotificationClick = () => {
    if (showNotification) {
      // وقتی نوتیفیکیشن باز است و دوباره کلیک می‌کنی
      setShowNotification(false);
      setHasNewQuestion(false);
      localStorage.setItem("hasNewQuestion", "false");
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    } else {
      // وقتی نوتیفیکیشن بسته است و کلیک می‌کنی که بازش کنی
      setShowNotification(true);
      timeoutRef.current = setTimeout(() => {
        setHasNewQuestion(false);
        setShowNotification(false);
        localStorage.setItem("hasNewQuestion", "false");
        timeoutRef.current = null;
      }, 33000);
    }
  };
  

  return (
    <Navbar
      expand="lg"
      className="dashboard-header dashboard-bg d-flex justify-content-between align-items-center px-4 py-3"
    >
      <div className="d-flex align-items-center gap-3">
        <FaBars onClick={toggleSidebar} className="d-md-none" />
        {sidebarMini ? (
          <FaAngleDoubleLeft
            onClick={toggleMini}
            className="d-none d-md-inline"
          />
        ) : (
          <FaAngleDoubleRight
            onClick={toggleMini}
            className="d-none d-md-inline"
          />
        )}
        <Link href={dashboardHref} className="text-decoration-none">
          داشبورد
        </Link>
      </div>

      <div className="d-flex align-items-center gap-3">
        <NotificationBell
          hasNewQuestion={hasNewQuestion}
          onClick={handleNotificationClick}
          showNotification={showNotification}
        />
        <Link href={"/"}>
          <FaHome size={18} />
        </Link>
        <div
          onClick={toggleMode}
          style={{ cursor: "pointer" }}
          title="تغییر تم"
        >
          {darkMode ? <FaSun size={15} /> : <FaMoon size={15} />}
        </div>

        <div onClick={handleLogout} style={{ cursor: "pointer" }} title="خروج">
          <FaPowerOff size={15} />
        </div>
      </div>
    </Navbar>
  );
};

export default Header;
