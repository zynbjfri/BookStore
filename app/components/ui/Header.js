"use client";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import { Navbar, Form, FormControl } from "react-bootstrap";
import { FaSun, FaMoon, FaPowerOff, FaSearch } from "react-icons/fa";
import { useRouter } from "next/navigation";

const Header = () => {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchValue, setSearchValue] = useState("");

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
      className="dashboard-header  dashboard-bg d-flex justify-content-between align-items-center px-4 py-3"
    >
      <div className="d-flex align-items-center gap-3">
        <Link href={"/admin"} className="text-decoration-none text-black">
          داشبورد
        </Link>
        <FaSearch
          size={15}
          style={{ cursor: "pointer" }}
          onClick={() => setShowSearch(!showSearch)}
        />
        {showSearch && (
          <Form className="ms-2">
            <FormControl
              type="text"
              placeholder="جستجو..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              autoFocus
            />
          </Form>
        )}
      </div>
      <div className="d-flex align-items-center gap-3">
        <div onClick={toggleMode} style={{ cursor: "pointer" }}>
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
