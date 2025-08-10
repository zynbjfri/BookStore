"use client";
import React, { useEffect, useRef, useState } from "react";
import * as FaIcons from "react-icons/fa";
import { FiSearch } from "react-icons/fi";
import Image from "next/image";
import { useRouter } from "next/navigation";
import RoleBasedDashboardLink from "../ui/auth/RoleBasedDashboardLink";
import LogoutButton from "../ui/auth/LogoutButton";
import { FaBook, FaTag } from "react-icons/fa";

// تابع ساختاردهی منو به صورت درختی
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

// کامپوننت آیتم منو (با پشتیبانی از منوهای تو در تو)
const MenuItem = ({ menu }) => {
  const [open, setOpen] = useState(false);
  const Icon = FaIcons[menu.icon] || FaIcons.FaBook;
  const hasChildren = menu.children && menu.children.length > 0;

  const handleClick = (e) => {
    if (hasChildren) {
      e.preventDefault();
      setOpen((prev) => !prev);
    }
  };

  return (
    <div className="group position-relative">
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
          className="dropdown-menu position-absolute"
          style={{ top: "100%", left: 0 }}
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
  const [loadingMenus, setLoadingMenus] = useState(false);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const debounceRef = useRef(null);
  const router = useRouter();
  const [setting, setSetting] = useState(null);
  useEffect(() => {
    const fetchSetting = async () => {
      try {
        const res = await fetch("/api/settings");
        const data = await res.json();
        setSetting(data);
      } catch (error) {
        console.error("خطا در دریافت تنظیمات:", error);
      }
    };

    fetchSetting();
  }, []);

  // بارگذاری منوها
  const fetchMenus = async () => {
    setLoadingMenus(true);
    try {
      const res = await fetch("/api/menus");
      const data = await res.json();
      const activeMenus = data.filter((item) => item.isActive);
      const menuTree = buildMenuTree(activeMenus);
      setMenus(menuTree);
    } catch (error) {
      console.error("خطا در دریافت منوها:", error);
    } finally {
      setLoadingMenus(false);
    }
  };

  useEffect(() => {
    fetchMenus();
  }, []);

  // بسته شدن لیست نتایج با کلیک بیرون
  useEffect(() => {
    const handleClickOutside = () => setShowResults(false);
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // تغییر مقدار سرچ با دیبونس
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearch(value);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      if (!value.trim()) {
        setResults([]);
        setShowResults(false);
        return;
      }

      setLoadingSearch(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(value)}`);
        const data = await res.json();
        setResults(data);
        setShowResults(true);
      } catch (err) {
        console.error("خطا در جست‌وجو:", err);
        setResults([]);
        setShowResults(true);
      } finally {
        setLoadingSearch(false);
      }
    }, 400);
  };

  return (
    <header
      // ref={headerRef}
      className="header-fixed bg-white shadow-sm py-3 px-5 z-1000"
    >
      <div className="container-xxl">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-2">
          <a href="/">
            {setting?.logo ? (
              <Image
                src={setting.logo}
                alt="Logo"
                width={60}
                height={60}
                priority
              />
            ) : (
              <Image
                src="/LOGO.jpeg"
                alt="Default Logo"
                width={60}
                height={60}
                priority
              />
            )}
          </a>

          <div className="search-wrapper" onClick={(e) => e.stopPropagation()}>
            <input
              type="text"
              className="search-input"
              placeholder="جست‌وجو در کتابکده"
              value={search}
              onChange={handleSearchChange}
              autoComplete="off"
            />
            <span className="search-icon">
              <FiSearch size={18} />
            </span>

            {search.trim() && showResults && (
              <div className="search-results">
                {loadingSearch ? (
                  <div className="search-loading">در حال جست‌وجو...</div>
                ) : results.length > 0 ? (
                  results.map((item) => (
                    <div
                      key={item._id}
                      className="search-result-item"
                      onClick={() => {
                        setSearch(item.name);
                        setShowResults(false);
                        if (item.type === "tag") {
                          router.push(
                            `/products/tags?q=${encodeURIComponent(item.name)}`
                          );
                        } else if (item.type === "product") {
                          router.push(`/product/${item._id}`);
                        }
                      }}
                    >
                      {item.type === "product" && (
                        <FaBook className="search-icon-item" />
                      )}
                      {item.type === "tag" && (
                        <FaTag className="search-icon-item" />
                      )}{" "}
                      {item.name}
                    </div>
                  ))
                ) : (
                  <div className="search-no-results">چیزی یافت نشد</div>
                )}
              </div>
            )}
          </div>

          <div className="d-flex gap-2 align-items-center">
            <RoleBasedDashboardLink />
            <LogoutButton />
          </div>
        </div>

        <nav className="d-flex gap-4 justify-content-start text-muted position-relative mt-4">
          {loadingMenus ? (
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
