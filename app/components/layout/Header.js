// "use client";
// import React, { useEffect, useRef, useState } from "react";
// import * as FaIcons from "react-icons/fa";
// import { FiSearch } from "react-icons/fi";
// import Image from "next/image";
// import { useRouter } from "next/navigation";
// import RoleBasedDashboardLink from "../ui/auth/RoleBasedDashboardLink";
// import LogoutButton from "../ui/auth/LogoutButton";
// import { FaBook, FaTag, FaShoppingCart, FaTrash } from "react-icons/fa";
// import { useCart } from "@/app/context/CartContext";
// import Link from "next/link";
// import { usePathname } from "next/navigation";

// // تابع ساختاردهی منو به صورت درختی
// const buildMenuTree = (items) => {
//   const map = {};
//   const roots = [];

//   items.forEach((item) => {
//     map[item._id.toString()] = { ...item, children: [] };
//   });

//   items.forEach((item) => {
//     let parentId = undefined;
//     if (item.parent) {
//       if (typeof item.parent === "string") {
//         parentId = item.parent;
//       } else if (typeof item.parent === "object" && item.parent._id) {
//         parentId = item.parent._id.toString();
//       }
//     }

//     if (parentId && map[parentId]) {
//       map[parentId].children.push(map[item._id.toString()]);
//     } else {
//       roots.push(map[item._id.toString()]);
//     }
//   });

//   Object.values(map).forEach((menu) => {
//     if (menu.children.length > 0) {
//       menu.children.sort((a, b) => a.order - b.order);
//     }
//   });

//   roots.sort((a, b) => a.order - b.order);
//   return roots;
// };

// // آیتم منو
// const MenuItem = ({ menu, onItemClick }) => {

//   const [open, setOpen] = useState(false);
//   const Icon = FaIcons[menu.icon] || FaIcons.FaBook;
//   const hasChildren = menu.children && menu.children.length > 0;

//   const handleClick = (e) => {
//     if (hasChildren) {
//       e.preventDefault();
//       setOpen((prev) => !prev);

//     } else {
//       onItemClick?.();

//     }
//   };

//   return (
//     <div className="group position-relative">
//       <a
//         href={menu.url || "#"}
//         className="d-flex align-items-center gap-1 px-2 py-1 text-muted text-decoration-none"
//         onClick={handleClick}
//       >
//         <Icon className="icon" />
//         {menu.title}
//         {hasChildren && <FaIcons.FaChevronDown className="chevron-icon" />}
//       </a>
//       {hasChildren && open && (
//         <div className="dropdown-menu position-absolute dropdown-menu-custom">
//           {menu.children.map((child) => (
//             <MenuItem key={child._id} menu={child} />
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// const Header = () => {
//   const [menus, setMenus] = useState([]);
//   const [loadingMenus, setLoadingMenus] = useState(false);
//   const [search, setSearch] = useState("");
//   const [results, setResults] = useState([]);
//   const [loadingSearch, setLoadingSearch] = useState(false);
//   const [showResults, setShowResults] = useState(false);
//   const debounceRef = useRef(null);
//   const router = useRouter();
//   const [setting, setSetting] = useState(null);
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const [cartDropdownOpen, setCartDropdownOpen] = useState(false); // State for cart dropdown
//   const pathname = usePathname(); // ← مسیر فعلی را بگیرید

//   const { cart } = useCart();
//   const totalItems =
//     cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

//   // بررسی مسیر فعلی
//   const isAdminPage = pathname?.startsWith("/admin");

//   const [cartDropdownOpen, setCartDropdownOpen] = useState(false);
//   const { cart, decreaseQuantity } = useCart();
//   const totalItems = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
//   const menuRef = useRef(null);

//   useEffect(() => {
//     const fetchSetting = async () => {
//       try {
//         const res = await fetch("/api/settings");
//         const data = await res.json();
//         setSetting(data);
//       } catch (error) {
//         console.error("خطا در دریافت تنظیمات:", error);
//       }
//     };
//     fetchSetting();
//   }, []);

//   const fetchMenus = async () => {
//     setLoadingMenus(true);
//     try {
//       const res = await fetch("/api/menus");
//       const data = await res.json();
//       const activeMenus = data.filter((item) => item.isActive);
//       const menuTree = buildMenuTree(activeMenus);
//       setMenus(menuTree);
//     } catch (error) {
//       console.error("خطا در دریافت منوها:", error);
//     } finally {
//       setLoadingMenus(false);
//     }
//   };

//   useEffect(() => {
//     fetchMenus();
//   }, []);

//   useEffect(() => {

//     const handleClickOutside = (e) => {
//       if (menuRef.current && !menuRef.current.contains(e.target)) {
//         setShowResults(false);
//         if (mobileMenuOpen) {
//           setMobileMenuOpen(false);
//         }
//         setCartDropdownOpen(false);
//       }
//     };
//     document.addEventListener("click", handleClickOutside);
//     return () => document.removeEventListener("click", handleClickOutside);
//   }, [mobileMenuOpen]);

//   const handleSearchChange = (e) => {
//     const value = e.target.value;
//     setSearch(value);

//     if (debounceRef.current) clearTimeout(debounceRef.current);

//     debounceRef.current = setTimeout(async () => {
//       if (!value.trim()) {
//         setResults([]);
//         setShowResults(false);
//         return;
//       }

//       setLoadingSearch(true);
//       try {
//         const res = await fetch(`/api/search?q=${encodeURIComponent(value)}`);
//         const data = await res.json();
//         setResults(data);
//         setShowResults(true);
//       } catch (err) {
//         console.error("خطا در جست‌وجو:", err);
//         setResults([]);
//         setShowResults(true);
//       } finally {
//         setLoadingSearch(false);
//       }
//     }, 400);
//   };

//   const toggleCartDropdown = (e) => {
//     e.stopPropagation();
//     if (!cart?.items || cart.items.length === 0) {
//       router.push("/cart");
//       return;
//     }
//     setCartDropdownOpen((prev) => !prev);
//   };

//   return (
//     <header className="header-fixed bg-white shadow-sm py-3 px-3 px-lg-5">
//       <div className="container-xxl d-flex align-items-center justify-content-between gap-3">
//         {/* لوگو */}
//         <a href="/" className="d-flex align-items-center gap-2 d-none d-md-flex">
//           {setting?.logo ? (
//             <Image src={setting.logo} alt="Logo" width={60} height={60} priority />
//           ) : (
//             <Image src="/LOGO.jpeg" alt="Default Logo" width={60} height={60} priority />
//           )}
//         </a>

//         {/* دکمه همبرگری موبایل */}
//         <button
//           className="hamburger-btn d-sm-none border-0 bg-transparent"
//           onClick={(e) => {
//             e.stopPropagation();
//             setMobileMenuOpen(!mobileMenuOpen);
//           }}
//           aria-label="Toggle menu"
//         >
//           <FaIcons.FaBars size={22} />
//         </button>

//         {/* سرچ */}
//         {!mobileMenuOpen && (
//           <div
//             className="search-wrapper position-relative"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <input
//               type="text"
//               className="search-input"
//               placeholder="جست‌وجو در کتابکده"
//               value={search}
//               onChange={handleSearchChange}
//               autoComplete="off"
//             />
//             <span className="search-icon">
//               <FiSearch size={18} />
//             </span>

//             {search.trim() && showResults && (
//               <div className="search-results">
//                 {loadingSearch ? (
//                   <div className="search-loading">در حال جست‌وجو...</div>
//                 ) : results.length > 0 ? (
//                   results.map((item) => (
//                     <div
//                       key={item._id}
//                       className="search-result-item"
//                       onClick={() => {
//                         setSearch(item.name);
//                         setShowResults(false);
//                         if (item.type === "tag") {
//                           router.push(
//                             `/products/tags?q=${encodeURIComponent(item.name)}`
//                           );
//                         } else if (item.type === "product") {
//                           router.push(`/product/${item._id}`);
//                         }
//                       }}
//                     >
//                       {item.type === "product" && <FaBook className="search-icon-item" />}
//                       {item.type === "tag" && <FaTag className="search-icon-item" />}
//                       {item.type === "author" && <FaUser className="search-icon-item" />}
//                       {item.label}
//                     </div>
//                   ))
//                 ) : (
//                   <div className="search-no-results">چیزی یافت نشد</div>
//                 )}
//               </div>
//             )}
//           </div>
//         )}

//         {/* بخش ورود و خروج */}
//         <div className="auth-buttons d-flex gap-2 align-items-center d-none d-sm-flex">
//           <RoleBasedDashboardLink />
//           <LogoutButton />
//           {/* سبد خرید */}
//           {/* فقط در صفحات غیر ادمین سبد خرید نمایش داده شود */}
//           {!isAdminPage && (
//             <section className="header-cart CartDropdown d-inline ps-3 position-relative">
//               <button
//                 className="btn btn-link position-relative text-dark header-cart-link ms-3"
//                 onClick={toggleCartDropdown}
//               >
//                 <FaShoppingCart
//                   style={{ fontSize: "25px", color: "#8c42abef" }}
//                 />
//                 {totalItems > 0 && (
//                   <span
//                     style={{ top: "80%" }}
//                     className="position-absolute start-0 translate-middle badge rounded-pill bg-cart"
//                   >
//                     {totalItems}
//                   </span>
//                 )}
//               </button>
//               {cartDropdownOpen && (
//                 <section className="header-cart-dropdown shadow-lg">
//                   <section className="border-bottom d-flex justify-content-between p-2">
//                     <span className="text-muted">{totalItems} کالا</span>
//                     <Link
//                       className="text-decoration-none text-header-cart"
//                       href="/cart"

//         {/* ورود، خروج و سبد خرید */}
//         <div className="auth-buttons d-flex gap-2 align-items-center d-none d-sm-flex">
//           <RoleBasedDashboardLink />
//           <LogoutButton />

//           <section className="header-cart CartDropdown d-inline ps-3 position-relative">
//             <button
//               className="btn btn-link position-relative text-dark header-cart-link ms-5"
//               onClick={toggleCartDropdown}
//             >
//               <FaShoppingCart style={{ fontSize: "25px" }} />
//               {totalItems > 0 && (
//                 <span
//                   style={{ top: "80%" }}
//                   className="position-absolute start-0 translate-middle badge rounded-pill bg-cart"
//                 >
//                   {totalItems}
//                 </span>
//               )}
//             </button>

//             {cartDropdownOpen && (
//               <section className="header-cart-dropdown shadow-lg">
//                 <section className="border-bottom d-flex justify-content-between p-2">
//                   <span className="text-muted">{totalItems} کالا</span>
//                   <Link className="text-decoration-none text-header-cart" href="/cart">
//                     مشاهده سبد خرید
//                   </Link>
//                 </section>

//                 <section className="header-cart-dropdown-body m-2">
//                   {cart?.items?.map((item) => (
//                     <section
//                       key={item.product._id}
//                       className="header-cart-dropdown-body-item d-flex justify-content-start align-items-center p-2"

//                     >
//                       مشاهده سبد خرید
//                     </Link>
//                   </section>
//                   <section className="header-cart-dropdown-body m-2">
//                     {cart.items.map((item) => (
//                       <section
//                         key={item.product._id}
//                         className="header-cart-dropdown-body-item d-flex justify-content-start align-items-center p-2"
//                       >
//                         <Image
//                           src={item.product.imageUrl}
//                           alt={item.product.name}
//                           width={80}
//                           height={50}
//                           style={{ objectFit: "cover" }}
//                         />
//                         <section className="w-100 text-truncate ms-2 d-flex me-2">
//                           {item.product.name}
//                           <section className="bg-cart ms-2 text-quantity">
//                             {item.quantity}
//                           </section>
//                         </section>
//                         <section className="flex-shrink-1">
//                           <a
//                             className="text-muted text-decoration-none p-1"
//                             href="#"
//                             onClick={(e) => {
//                               e.preventDefault();
//                               decreaseQuantity(item.product._id);
//                             }}
//                           >
//                             <FaTrash />
//                           </a>
//                         </section>
//                       </section>
//                     ))}
//                   </section>
//                   <section className="header-cart-dropdown-footer border-top d-flex justify-content-between align-items-center p-2">
//                     <section className="d-flex">
//                       <section className="me-2">مبلغ قابل پرداخت :</section>
//                       <section>
//                         {cart.items
//                           .reduce(
//                             (total, item) =>
//                               total + (item.product.price || 0) * item.quantity,
//                             0
//                           )
//                           .toLocaleString()}
//                         تومان
//                       </section>
//                     </section>

//                   </section>
//                   <section className="d-flex justify-content-end m-3">
//                     <Link
//                       className="bg-cart text-white text-decoration-none px-2 py-1 rounded-1"
//                       href="/cart"
//                     >
//                       ثبت سفارش
//                     </Link>
//                   </section>
//                 </section>
//               )}
//             </section>
//           )}
//                   ))}
//                 </section>

//                 <section className="header-cart-dropdown-footer border-top d-flex justify-content-between align-items-center p-2">
//                   <section className="d-flex">
//                     <section className="me-2">مبلغ قابل پرداخت :</section>
//                     <section>
//                       {cart?.items
//                         ?.reduce(
//                           (total, item) => total + (item.product.price || 0) * item.quantity,
//                           0
//                         )
//                         .toLocaleString()} تومان
//                     </section>
//                   </section>
//                 </section>

//                 <section className="d-flex justify-content-end m-3">
//                   <Link
//                     className="bg-cart text-white text-decoration-none px-2 py-1 rounded-1"
//                     href="/cart"
//                   >
//                     ثبت سفارش
//                   </Link>
//                 </section>
//               </section>
//             )}
//           </section>
//         </div>
//       </div>

//       {/* منوی اصلی */}
//       <nav className="d-none d-sm-flex gap-4 justify-content-start text-muted position-relative mt-4">
//         {loadingMenus ? (
//           <span className="text-muted">در حال بارگذاری...</span>
//         ) : menus.length > 0 ? (
//           menus.map((menu) => <MenuItem key={menu._id} menu={menu} />)
//         ) : (
//           <span className="text-muted">منویی یافت نشد</span>
//         )}
//       </nav>

//       {/* منوی موبایل */}
//  {mobileMenuOpen && (
//         <nav
//           className="mobile-menu d-md-none"
//           onClick={(e) => e.stopPropagation()}
//         >
//           {loadingMenus ? (
//             <span className="text-muted">در حال بارگذاری...</span>
//           ) : menus.length > 0 ? (
//             menus.map((menu) => <MenuItem key={menu._id} menu={menu} />)
//           ) : (
//             <span className="text-muted">منویی یافت نشد</span>
//           )}
//           <div className="d-flex gap-2 align-items-center mt-3">
//             <RoleBasedDashboardLink />
//             <LogoutButton />
//           </div>
//         </nav>
//       )}
//     </header>
//   );
// };

// export default Header;

"use client";
import React, { useEffect, useRef, useState } from "react";
import * as FaIcons from "react-icons/fa";
import { FiSearch } from "react-icons/fi";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import RoleBasedDashboardLink from "../ui/auth/RoleBasedDashboardLink";
import LogoutButton from "../ui/auth/LogoutButton";
import { FaBook, FaTag, FaShoppingCart, FaTrash, FaUser } from "react-icons/fa";
import { useCart } from "@/app/context/CartContext";
import Link from "next/link";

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
      e.stopPropagation(); // جلوگیری از نشت رویداد
      setOpen((prev) => !prev);

    } else {
      onItemClick?.();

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
        {hasChildren && <FaIcons.FaChevronDown className="chevron-icon" />}
      </a>
      {hasChildren && open && (
        <div className="dropdown-menu position-absolute dropdown-menu-custom">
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartDropdownOpen, setCartDropdownOpen] = useState(false);
  const pathname = usePathname();
  const menuRef = useRef(null);

  const { cart, decreaseQuantity } = useCart();
  const totalItems = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  // بررسی مسیر فعلی
  const isAdminPage = pathname?.startsWith("/admin");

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

  useEffect(() => {

    const handleClickOutside = (e) => {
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
      // اگر خالیه برو به صفحه سبد خرید
      router.push("/cart");
      return;
    }
    setCartDropdownOpen((prev) => !prev);
  };

  const { decreaseQuantity } = useCart();

  return (
    <header className="header-fixed bg-white shadow-sm py-3 px-5 z-1000">
      <div className="container-xxl d-flex align-items-center justify-content-between gap-3 flex-wrap">
        {/* لوگو */}
        <a
          href="/"
          className="d-flex align-items-center gap-2 d-none d-md-flex"
        >
          <Image
            src={setting?.logo || "/LOGO.jpeg"}
            alt="Logo"
            width={60}
            height={60}
            priority
          />
        </a>

        {/* دکمه همبرگری موبایل */}
        <button
          className="hamburger-btn d-sm-none border-0 bg-transparent"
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
                      )}
                      {item.name}
                    </div>
                  ))
                ) : (
                  <div className="search-no-results">چیزی یافت نشد</div>
                )}
              </div>
            )}
          </div>
        )}


        {/* ورود، خروج و سبد خرید */}
        <div className="auth-buttons d-flex gap-2 align-items-center d-none d-sm-flex">
          <RoleBasedDashboardLink />
          <LogoutButton />

          {/* فقط در صفحات غیر ادمین سبد خرید نمایش داده شود */}
          {!isAdminPage && (
            <section className="header-cart CartDropdown d-inline ps-3 position-relative">
              <button
                className="btn btn-link position-relative text-dark header-cart-link ms-5"
                onClick={toggleCartDropdown}
              >
                <FaShoppingCart
                  style={{ fontSize: "25px", color: "#8c42abef" }}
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
                      <section
                        key={item.product._id}
                        className="header-cart-dropdown-body-item d-flex justify-content-start align-items-center p-2"
                      >
                        <Image
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          width={80}
                          height={50}
                          style={{ objectFit: "cover" }}
                        />
                        <section className="w-100 text-truncate ms-2 d-flex me-2">
                          {item.product.name}
                          <section className="bg-cart ms-2 text-quantity">
                            {item.quantity}
                          </section>
                        </section>
                        <section className="flex-shrink-1">
                          <a
                            className="text-muted text-decoration-none p-1"
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              decreaseQuantity(item.product._id);
                            }}
                          >
                            <FaTrash />
                          </a>
                        </section>
                      </section>
                    ))}
                  </section>

                  <section className="header-cart-dropdown-footer border-top d-flex justify-content-between align-items-center p-2">
                    <section className="d-flex">
                      <section className="me-2">مبلغ قابل پرداخت :</section>
                      <section>
                        {cart.items
                          .reduce(
                            (total, item) =>
                              total + (item.product.price || 0) * item.quantity,
                            0
                          )
                          .toLocaleString()}{" "}
                        تومان
                      </section>
                    </section>
                  </section>

                  <section className="d-flex justify-content-end m-3">
                    <Link
                      className="bg-cart text-white text-decoration-none px-2 py-1 rounded-1"
                      href="/cart"
                    >
                      ثبت سفارش
                    </Link>
                  </section>
                </section>
              )}
            </section>
          )}
        </div>
      </div>

      {/* منوی اصلی */}
      <nav className="d-none d-sm-flex gap-4 justify-content-start text-muted position-relative mt-4">
        {loadingMenus ? (
          <span className="text-muted">در حال بارگذاری...</span>
        ) : menus.length > 0 ? (
          menus.map((menu) => <MenuItem key={menu._id} menu={menu} />)
        ) : (
          <span className="text-muted">منویی یافت نشد</span>
        )}
      </nav>

      {/* منوی موبایل */}
      {mobileMenuOpen && (
        <nav
          className="mobile-menu d-md-none"
          onClick={(e) => e.stopPropagation()}
        >
          {loadingMenus ? (
            <span className="text-muted">در حال بارگذاری...</span>
          ) : menus.length > 0 ? (
            menus.map((menu) => <MenuItem key={menu._id} menu={menu} />)
          ) : (
            <span className="text-muted">منویی یافت نشد</span>
          )}

          <div className="d-flex gap-2 align-items-center mt-3">
            <RoleBasedDashboardLink />
            <LogoutButton />
          </div>
        </nav>
      )}
    </header>
  );
};

export default Header;
