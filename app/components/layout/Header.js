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
import { useSession } from "next-auth/react";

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

const Header = () => {
  const { startLoading, stopLoading } = usePageLoader();
  const [menus, setMenus] = useState([]);
  const [loadingMenus, setLoadingMenus] = useState(false);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const debounceRef = useRef(null);
  const router = useRouter();
  const [setting, setSetting] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartDropdownOpen, setCartDropdownOpen] = useState(false);
  const pathname = usePathname();
  const menuRef = useRef(null);
  const searchRef = useRef(null);
  const cartRef = useRef(null);
  const { data: session } = useSession();
  const { cart, removeFromCart, error, setError } = useCart();
  const [alert, setAlert] = useState({ show: false, message: "", type: "" });
  const totalItems = cart?.items?.length || 0;

  const isAdminPage = pathname?.startsWith("/admin");
  const isAdmin = session?.user?.role === "admin";

  // تابع showAlert
  const showAlert = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: "", type: "" }), 5000);
  };

  useEffect(() => {
    const fetchInitialData = async () => {
      startLoading();
      setLoadingMenus(true);
      try {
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
    fetchInitialData();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (cartRef.current && !cartRef.current.contains(e.target)) {
        setCartDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowResults(false);
      }
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowResults(false);
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
        }
        setCartDropdownOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (isAdmin) {
      setCartDropdownOpen(false);
    }
  }, [isAdmin]);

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
    if (!cart?.items || cart.items.length === 0) {
      router.push("/cart");
      return;
    }
    setCartDropdownOpen((prev) => !prev);
  };

  useEffect(() => {
    setCartDropdownOpen(false);
    setMobileMenuOpen(false);
    setShowResults(false);
  }, [pathname]);

  const totalPrice =
    cart?.items?.reduce((total, item) => total + (item.product?.price || 0), 0) ||
    0;
  const totalDiscountedPrice =
    cart?.items?.reduce(
      (total, item) => total + (item.product?.discountedPrice || 0),
      0
    ) || 0;
  const payableAmount =
    cart?.items?.length > 0
      ? totalPrice - totalDiscountedPrice - (cart?.discountPrice || 0)
      : 0;

  return (
    <header className="header-fixed bg-white shadow-sm py-3 px-3 px-sm-4 z-1000">
      <div className="container-xxl d-flex align-items-center justify-content-between gap-3">
        <Link
          href="/"
          className="d-flex align-items-center gap-2 d-none d-md-flex"
        >
          {setting?.logo ? (
            <Image src={setting.logo} alt="Logo" width={60} height={60} priority />
          ) : (
            <Image
              src="/LOGO.jpeg"
              alt="Default Logo"
              width={60}
              height={60}
              priority
            />
          )}
        </Link>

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
              <div className="search-results">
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
                            `/products/author?q=${encodeURIComponent(item.label)}`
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
          <div className="auth-buttons d-flex gap-2 align-items-center d-none d-sm-flex">
            <RoleBasedDashboardLink />
            <LogoutButton />
          </div>
          {!isAdmin && !isAdminPage && (
            <section
              className="header-cart CartDropdown d-inline position-relative"
              ref={cartRef}
            >
              <button
                className="position-relative ps-sm-3 header-cart-link"
                onClick={toggleCartDropdown}
              >
                <FaShoppingCart />
                {totalItems > 0 && (
                  <span className="total-badge">{totalItems}</span>
                )}
              </button>
              {cartDropdownOpen && (
                <section className="header-cart-dropdown shadow-lg rounded-3">
                  {(error || alert.show) && (
                    <div
                      className={`alert alert-${
                        alert.type || "danger"
                      } alert-dismissible fade show m-2`}
                      role="alert"
                    >
                      {alert.show ? alert.message : error}
                      <button
                        type="button"
                        className="btn-close"
                        onClick={() =>
                          setAlert({ show: false, message: "", type: "" })
                        }
                        aria-label="Close"
                      ></button>
                    </div>
                  )}
                  <section className="border-bottom d-flex justify-content-between p-2 align-items-center">
                    <span className="text-muted">{totalItems} کالا</span>
                  </section>
                  <section className="header-cart-dropdown-body m-2">
                    <table className="table table-sm align-middle mb-0">
                      <thead className="text-muted small">
                        <tr>
                          <th scope="col">کالا</th>
                          <th scope="col">قیمت</th>
                          <th scope="col" className="text-center">
                            حذف
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {cart?.items?.map((item) => {
                          if (!item?.product) {
                            return (
                              <tr key={item._id || Math.random()}>
                                <td>در حال بارگذاری...</td>
                                <td>-</td>
                                <td className="text-center">
                                  <FaTrash
                                    style={{ cursor: "pointer" }}
                                    onClick={() => {
                                      removeFromCart(item.product?._id).catch(() => {
                                        showAlert("خطا در حذف محصول", "danger");
                                      });
                                    }}
                                  />
                                </td>
                              </tr>
                            );
                          }
                          const name = item.product.name || "محصول نامشخص";
                          return (
                            <tr key={item.product._id}>
                              <td>
                                <div className="d-flex align-items-center">
                                  {item.product.imageUrl ? (
                                    <Image
                                      src={item.product.imageUrl}
                                      alt={name}
                                      width={40}
                                      height={60}
                                      className="rounded"
                                      style={{ objectFit: "cover" }}
                                    />
                                  ) : (
                                    <span>تصویر موجود نیست</span>
                                  )}
                                  <span className="ms-2">
                                    {name.length > 10 ? name.slice(0, 10) + "..." : name}
                                  </span>
                                </div>
                              </td>
                              <td>
                                {item.product.price
                                  ? item.product.price.toLocaleString() + " تومان"
                                  : "-"}
                              </td>
                              <td className="text-center">
                                <FaTrash
                                  style={{ cursor: "pointer" }}
                                  onClick={() => {
                                    removeFromCart(item.product._id).catch(() => {
                                      showAlert("خطا در حذف محصول", "danger");
                                    });
                                  }}
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </section>
                  <section className="header-cart-dropdown-footer px-3 d-flex justify-content-between align-items-center p-2 fw-bold">
                    <span>مبلغ قابل پرداخت :</span>
                    <span>{payableAmount.toLocaleString()} تومان</span>
                  </section>
                  <section className="cart-btn d-flex justify-content-end m-3">
                    <Link
                      className="bg-cart text-white text-decoration-none px-3 py-2 rounded-2"
                      href="/cart"
                    >
                      مشاهده سبد خرید
                    </Link>
                  </section>
                </section>
              )}
            </section>
          )}
        </div>
      </div>
      <nav className="d-none d-md-flex gap-4 justify-content-start text-muted position-relative mt-4">
        {loadingMenus ? (
          <span className="text-muted">در حال بارگذاری...</span>
        ) : menus.length > 0 ? (
          menus.map((menu) => (
            <MenuItem key={menu._id} menu={menu} onItemClick={() => {}} />
          ))
        ) : (
          <span className="text-muted">منویی یافت نشد</span>
        )}
      </nav>
      {mobileMenuOpen && (
        <>
          <div
            className="overlay"
            onClick={() => setMobileMenuOpen(false)}
          ></div>
          <nav
            className={`mobile-menu ${mobileMenuOpen ? "open" : ""} d-md-none pt-5`}
            onClick={(e) => e.stopPropagation()}
          >
            <Link href="/">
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
            </Link>
            <div className="mt-5">
              {loadingMenus ? (
                <span className="text-muted">در حال بارگذاری...</span>
              ) : menus.length > 0 ? (
                menus.map((menu) => (
                  <MenuItem key={menu._id} menu={menu} onItemClick={() => {}} />
                ))
              ) : (
                <span className="text-muted">منویی یافت نشد</span>
              )}
            </div>
            <div className="d-flex gap-2 align-items-center justify-content-center mt-5">
              <RoleBasedDashboardLink />
              <LogoutButton />
            </div>
          </nav>
        </>
      )}
    </header>
  );
};

export default Header;