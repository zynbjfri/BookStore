"use client";

import React, { useEffect, useState } from "react";
import * as FaIcons from "react-icons/fa";
import { FiSearch } from "react-icons/fi";
import RoleBasedDashboardLink from "../ui/auth/RoleBasedDashboardLink";
import Image from "next/image";
import LogoutButton from "../ui/auth/LogoutButton";

// تابع ساختار درختی منوها
const buildMenuTree = (items) => {
  const map = {};
  const roots = [];

  items.forEach((item) => {
    map[item._id.toString()] = { ...item, children: [] };
  });

  items.forEach((item) => {
    let parentId = undefined;
    if (item.parent) {
      if (typeof item.parent === "string") {
        parentId = item.parent;
      } else if (typeof item.parent === "object" && item.parent._id) {
        parentId = item.parent._id.toString();
      }
    }

    if (parentId && map[parentId]) {
      map[parentId].children.push(map[item._id.toString()]);
    } else {
      roots.push(map[item._id.toString()]);
    }
  });

  Object.values(map).forEach((menu) => {
    if (menu.children.length > 0) {
      menu.children.sort((a, b) => a.order - b.order);
    }
  });

  roots.sort((a, b) => a.order - b.order);
  return roots;
};

// کامپوننت بازگشتی برای منو و زیرمنوها با قابلیت باز/بسته شدن
const MenuItem = ({ menu }) => {
  const [open, setOpen] = useState(false);
  const Icon = FaIcons[menu.icon] || FaIcons.FaBook;
  const hasChildren = menu.children && menu.children.length > 0;

  const handleClick = (e) => {
    if (hasChildren) {
      e.preventDefault(); // جلوگیری از تغییر صفحه وقتی زیرمنو هست
      setOpen((prev) => !prev);
    }
  };

  return (
    <div className="group" style={{ position: "relative" }}>
      <a
        href={menu.url || "#"}
        className="d-flex align-items-center gap-1 px-2 py-1 text-muted text-decoration-none"
        onClick={handleClick}
      >
        <Icon className="icon" />
        {menu.title}
        {hasChildren && (
          <FaIcons.FaChevronDown
            style={{ marginLeft: "auto", fontSize: "0.7rem" }}
          />
        )}
      </a>
      {hasChildren && open && (
        <div
          className="dropdown-menu"
          style={{ position: "absolute", top: "100%", left: 0 }}
        >
          {menu.children.map((child) => (
            <MenuItem key={child._id} menu={child} />
          ))}
        </div>
      )}
    </div>
  );
};

const Header = () => {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const fetchMenus = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/menus");
      const data = await res.json();
      const activeMenus = data.filter((item) => item.isActive);
      const menuTree = buildMenuTree(activeMenus);
      setMenus(menuTree);
    } catch (error) {
      console.error("خطا در دریافت منوها:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenus();
  }, []);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    console.log("جستجو برای:", search);
    // اینجا می‌تونی انتقال به صفحه جستجو انجام بدی:
    // router.push(`/search?q=${search}`);
  };

  return (
    <header className="bg-white shadow-sm py-3 px-5 sticky-top z-1000">
      <div className="container-xxl">
        {/* ردیف اول */}
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-2">
          <a href="/">
            <Image src="/LOGO.jpeg" alt="Logo" width={60} height={60} />
          </a>

          <form
            onSubmit={handleSearchSubmit}
            className="position-relative flex-grow-1"
            style={{ maxWidth: "400px" }}
          >
            <span className="position-absolute top-50 translate-middle-y end-0 me-3 text-muted">
              <FiSearch size={18} />
            </span>
            <input
              type="text"
              value={search}
              onChange={handleSearchChange}
              className="form-control rounded-pill text-start pe-5 input-purple"
              placeholder="جست‌وجو در کتابکده"
            />
          </form>

          <div className="d-flex gap-2 align-items-center">
            <RoleBasedDashboardLink />
            <LogoutButton />
          </div>
        </div>

        {/* ردیف دوم: منوها */}
        <nav className="d-flex gap-4 justify-content-start text-muted position-relative mt-4">
          {loading ? (
            <span className="text-muted">در حال بارگذاری...</span>
          ) : menus.length > 0 ? (
            menus.map((menu) => <MenuItem key={menu._id} menu={menu} />)
          ) : (
            <span className="text-muted">منویی یافت نشد</span>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
