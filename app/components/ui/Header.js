"use client";
import { useSidebar } from "@/app/context/SidebarContext";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useState, useEffect } from "react";
import { Navbar, Form, FormControl } from "react-bootstrap";
import { useRouter } from "next/navigation";
import {
  FaSun,
  FaMoon,
  FaPowerOff,
  FaSearch,
  FaBars,
  FaAngleDoubleRight,
  FaAngleDoubleLeft,
} from "react-icons/fa";

const Header = () => {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const pathname = usePathname();

  const { toggleSidebar, toggleMini, sidebarMini } = useSidebar();
  const isAdmin = pathname.startsWith("/admin");
  const dashboardHref = isAdmin ? "/admin" : "/user";
  useEffect(() => {
    // اگر dark-mode ذخیره شده بود، اعمال کن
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

    if (newMode) {
      document.body.classList.add("dark-mode");
    } else {
      document.body.classList.remove("dark-mode");
    }
  };
  const handleLogout = () => {
    // اینجا می‌توانید توکن یا اطلاعات کاربر را پاک کنید
    // localStorage.removeItem("token");

    // هدایت به صفحه ورود
    router.push("/"); // مسیر مورد نظر شما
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
        <div onClick={toggleMode}>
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
