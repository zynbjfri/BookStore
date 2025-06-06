"use client";
import Link from "next/link";
import React, { useState } from "react";
import { Navbar, NavbarBrand, Form, FormControl } from "react-bootstrap";
import { FaSun, FaMoon, FaPowerOff, FaSearch } from "react-icons/fa";

const Header = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const toggleMode = () => {
    setDarkMode(!darkMode);
    document.body.classList.toggle("dark-mode");
  };
  const handleLogout = () => {
    
  };
  const handleSearchClick = () => {
    setShowSearch(!showSearch);
  };

  const handleSearchChange = (e) => {
    setSearchValue(e.target.value);

  };
  return (
    <Navbar
      expand="lg"
      className="d-flex justify-content-between align-items-center rounded dashboard-bg px-4 py-3"
    >
 <div className="d-flex align-items-center gap-3">
        <Link href={'/admin'} className="m-0 text-decoration-none text-black">داشبورد</Link>
        <FaSearch 
          size={15} 
          style={{ cursor: "pointer" }} 
          title="جستجو" 
          onClick={handleSearchClick} 
        />
        {showSearch && (
          <Form className="ms-2">
            <FormControl
              type="text"
              placeholder="جستجو..."
              className="me-2"
              value={searchValue}
              onChange={handleSearchChange}
              autoFocus
            />
          </Form>
        )}
      </div>      <div className="d-flex align-items-center gap-3">
      <div onClick={toggleMode} style={{ cursor: "pointer" }}>
          {darkMode ? <FaSun size={15} /> : <FaMoon size={15} />}
        </div>
        <div
          onClick={handleLogout}
          style={{ cursor: "pointer" }}
          title="خروج"
        >
          <FaPowerOff size={15} />
        </div>
      </div>
    </Navbar>
  );
};

export default Header;
