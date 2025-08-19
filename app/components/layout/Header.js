"use client";
import React, { useEffect, useRef, useState } from "react";
import * as FaIcons from "react-icons/fa";
import { FiSearch } from "react-icons/fi";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import RoleBasedDashboardLink from "../ui/auth/RoleBasedDashboardLink";
import LogoutButton from "../ui/auth/LogoutButton";
import { FaBook, FaTag, FaShoppingCart, FaTrash } from "react-icons/fa";
import { useCart } from "@/app/context/CartContext";
import Link from "next/link";
import { usePageLoader } from "@/app/context/PageLoaderProvider";

// تابع ساختاردهی منو به صورت درختی
const buildMenuTree = (items) => {
  const map = {};
  const roots = [];

  items.forEach((item) => {
    map[item._id.toString()] = { ...item, children: [] };
  });

  items.forEach((item) => {
    let parentId;
    if (item.parent) {
      if (typeof item.parent === "string") parentId = item.parent;
      else if (typeof item.parent === "object" && item.parent._id)
        parentId = item.parent._id.toString();
    }

    if (parentId && map[parentId]) {
      map[parentId].children.push({ ...map[item._id.toString()] });
    } else {
      roots.push(map[item._id.toString()]);
    }
  });

  Object.values(map).forEach((menu) => {
    if (menu.children.length > 0)
      menu.children.sort((a, b) => a.order - b.order);
  });

  roots.sort((a, b) => a.order - b.order);
  return roots;
};

// آیتم منو
const MenuItem = ({ menu, onItemClick }) => {
  const [open, setOpen] = useState(false);
  const Icon = FaIcons[menu.icon] || FaIcons.FaBook;
  const hasChildren = menu.children && menu.children.length > 0;

  const handleClick = (e) => {
    if (hasChildren) {
      e.preventDefault();
      e.stopPropagation();
      setOpen((prev) => !prev);
    } else {
      onItemClick?.();
    }
  };

  return (
    <div className="group position-relative">
      <Link
        href={menu.url || "#"}
        className="d-flex align-items-center gap-1 px-2 py-1 text-muted text-decoration-none"
        onClick={handleClick}
      >
        <Icon className="icon" />
        {menu.title}
        {hasChildren && <FaIcons.FaChevronDown className="chevron-icon" />}
      </Link>
      {hasChildren && open && (
        <div className="dropdown-menu position-absolute dropdown-menu-custom">
          {menu.children.map((child) => (
            <MenuItem key={child._id} menu={child} onItemClick={onItemClick} />
          ))}
        </div>
      )}
    </div>
  );
};

// لیست منوها (موبایل و دسکتاپ)
const MenuList = ({ menus, onItemClick }) =>
  menus.map((menu) => (
    <MenuItem key={menu._id} menu={menu} onItemClick={onItemClick} />
  ));

const Header = () => {
  const { startLoading, stopLoading } = usePageLoader();
  const [menus, setMenus] = useState([]);
  const [loadingMenus, setLoadingMenus] = useState(false);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartDropdownOpen, setCartDropdownOpen] = useState(false);
  const [setting, setSetting] = useState(null);
  const debounceRef = useRef(null);
  const menuRef = useRef(null);
  const router = useRouter();
  const pathname = usePathname();
  const searchRef = useRef(null);
  const { cart, decreaseQuantity } = useCart();
  const totalItems =
    cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const isAdminPage = pathname?.startsWith("/admin");

  // گرفتن تنظیمات
  useEffect(() => {
    const fetchInitialData = async () => {
      startLoading();
      setLoadingMenus(true);

      try {
        // اجرای همزمان درخواست‌های تنظیمات و منوها
        const [settingsRes, menusRes] = await Promise.all([
          fetch("/api/settings").then((res) => res.json()),
          fetch("/api/menus").then((res) => res.json()),
        ]);

        setSetting(settingsRes);

        const activeMenus = menusRes.filter((item) => item.isActive);
        const menuTree = buildMenuTree(activeMenus);
        setMenus(menuTree);
      } catch (error) {
        console.error("خطا در دریافت داده‌ها:", error);
      } finally {
        stopLoading();
        setLoadingMenus(false);
      }
    };


  // گرفتن منوها
  useEffect(() => {
    const fetchMenus = async () => {
      setLoadingMenus(true);
      try {
        const res = await fetch("/api/menus");
        const data = await res.json();
        const activeMenus = data.filter((item) => item.isActive);
        setMenus(buildMenuTree(activeMenus));
      } catch (error) {
        console.error("خطا در دریافت منوها:", error);
      } finally {
        setLoadingMenus(false);
      }
    };
    fetchMenus();

    fetchInitialData();
  }, []);

  // کلیک خارج از منو برای بستن
  useEffect(() => {
    const handleClickOutside = (e) => {
      // برای سرچ
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowResults(false);
      }
      // برای منو
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowResults(false);
        setMobileMenuOpen(false);
        setCartDropdownOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // دیباونس جست‌وجو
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

  const toggleCartDropdown = (e) => {
    e.stopPropagation();
    if (!cart?.items || cart.items.length === 0) router.push("/cart");
    else setCartDropdownOpen((prev) => !prev);
  };

  return (

    <header
      className="header-fixed bg-white shadow-sm py-3 px-5 z-1000"
      ref={menuRef}
    >
      <div className="container-xxl d-flex align-items-center justify-content-between gap-3 flex-wrap">

        {/* لوگو */}
        <a
          href="/"
          className="d-flex align-items-center gap-2 d-none d-md-flex"
        >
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

        {/* همبرگر موبایل */}
        <button
          className="hamburger-btn d-md-none border-0 bg-transparent"
          onClick={(e) => {
            e.stopPropagation();
            setMobileMenuOpen(!mobileMenuOpen);
          }}
          aria-label="Toggle menu"
        >
          <FaIcons.FaBars size={24} />
        </button>

        {/* سرچ */}
        {!mobileMenuOpen && (
          <div
            className="search-wrapper position-relative"
            onClick={(e) => e.stopPropagation()}
            ref={searchRef}
          >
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
              <div className="search-results ">
                {loadingSearch ? (
                  <div className="search-loading">در حال جست‌وجو...</div>
                ) : results.length > 0 ? (
                  results.map((item) => (
                    <div
                      key={item.id}
                      className="search-result-item"
                      onClick={() => {
                        setSearch(item.label);
                        setShowResults(false);

                        if (item.type === "tag") {
                          router.push(
                            `/products/tags?q=${encodeURIComponent(item.label)}`
                          );
                        } else if (item.type === "author") {
                          router.push(
                            `/products/author?q=${encodeURIComponent(
                              item.label
                            )}`
                          );
                        } else if (item.type === "product") {
                          router.push(`/products/${item._id}`);
                        }
                      }}
                    >
                      {item.type === "product" && (
                        <FaBook className="search-icon-item" />
                      )}
                      {item.type === "tag" && (
                        <FaTag className="search-icon-item" />
                      )}
                      {item.type === "author" && (
                        <FaIcons.FaUser className="search-icon-item" />
                      )}
                      {item.label}
                    </div>
                  ))
                ) : (
                  <div className="search-no-results">چیزی یافت نشد</div>
                )}
              </div>
            )}
          </div>
        )}


        <div className="d-flex gap-2 align-items-center justify-content-end">
          {/* بخش ورود و خروج */}
          <div className="auth-buttons d-flex gap-2 align-items-center d-none d-sm-flex">
            <RoleBasedDashboardLink />
            <LogoutButton />
          </div>
          {/* سبد خرید */}
          {!isAdminPage && (
            <section className="header-cart CartDropdown d-inline position-relative">
              <button
                className="position-relative ps-sm-3 header-cart-link"
                onClick={toggleCartDropdown}
              >
                <FaShoppingCart
                  style={{ fontSize: "25px", color: "#8b42ab" }}
                />

                {totalItems > 0 && (
                  <span
                    style={{ top: "80%" }}
                    className="position-absolute start-0 translate-middle badge rounded-pill bg-cart"
                  >
                    {totalItems}
                  </span>
                )}
              </button>

              {cartDropdownOpen && (
                <section className="header-cart-dropdown shadow-lg">
                  <section className="border-bottom d-flex justify-content-between p-2">
                    <span className="text-muted">{totalItems} کالا</span>
                    <Link
                      className="text-decoration-none text-header-cart"
                      href="/cart"
                    >
                      مشاهده سبد خرید
                    </Link>
                  </section>

                  <section className="header-cart-dropdown-body m-2">
                    {cart?.items?.map((item) => (
                      <div
                        key={item._id}
                        className="cart-dropdown-item d-flex gap-2"
                      >
                        <Link
                          className="position-relative"
                          href={`/product/${item.productId}`}
                        >
                          <Image
                            src={item.image || "/LOGO.jpeg"}
                            alt={item.name}
                            width={70}
                            height={70}
                          />
                        </Link>
                        <div className="flex-grow-1 d-flex flex-column justify-content-between">
                          <div className="d-flex justify-content-between">
                            <span>{item.name}</span>
                            <FaTrash
                              className="text-danger cursor-pointer"
                              onClick={() => decreaseQuantity(item._id)}
                            />
                          </div>
                          <span>تعداد: {item.quantity}</span>
                        </div>
                      </div>

                    ))}
                  </section>
                </section>
              )}
            </section>
          )}
        </div>

        {/* منو دسکتاپ */}
        <nav className="d-none d-md-flex gap-3">
          {loadingMenus ? (
            <span>در حال بارگذاری منو...</span>
          ) : (
            <MenuList menus={menus} />
          )}
        </nav>

        {/* منو موبایل */}
        {mobileMenuOpen && (
          <div className="mobile-menu position-absolute top-100 start-0 bg-white shadow p-3 w-100">
            {loadingMenus ? (
              <span>در حال بارگذاری منو...</span>
            ) : (
              <MenuList
                menus={menus}
                onItemClick={() => setMobileMenuOpen(false)}
              />
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
