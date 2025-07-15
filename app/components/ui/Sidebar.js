"use client";
import Link from "next/link";
import React from "react";
import { Nav } from "react-bootstrap";
import {
  FaChartPie,
  FaLayerGroup,
  FaShoppingBag,
  FaTags,
  FaPercentage,
  FaTasks,
  FaWallet,
  FaUser,
} from "react-icons/fa";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useSidebar } from "@/app/context/SidebarContext";

const Sidebar = () => {
  const pathname = usePathname();
  const { sidebarMini, sidebarOpen, closeSidebar } = useSidebar();

  const isActive = (path) => pathname === path;
  const { data: session } = useSession();

  return (
    <>
      <div
        className={`sidebar-overlay ${sidebarOpen ? "show" : ""}`}
        onClick={closeSidebar}
      ></div>
      <aside
        className={`sidebar ${sidebarMini ? "mini" : ""} ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
        onClick={closeSidebar}
      >
        <div className="admin-profile text-center py-2">
          <img
            src="/avatar.png"
            alt="Admin Avatar"
            className="admin-avatar mb-2"
          />
          <h6 className="mb-0 text-white">
            {" "}
            سلام {session?.user.firstname} {session?.user.lastname}
          </h6>
          <p className="admin-role mt-2">مدیریت پنل ادمین</p>
        </div>

        <Nav className="flex-column">
          <Link
            href="/admin"
            className={isActive("/admin") ? "active-link" : ""}
          >
            <FaChartPie />
            <span className="menu-label">داشبورد</span>
          </Link>

          <Link
            href="/admin/products"
            className={isActive("/admin/products") ? "active-link" : ""}
          >
            <FaShoppingBag />
            <span className="menu-label">مدیریت محصولات</span>
          </Link>

          <Link
            href="/admin/categories"
            className={isActive("/admin/categories") ? "active-link" : ""}
          >
            <FaLayerGroup />
            <span className="menu-label">مدیریت دسته بندی ها</span>
          </Link>

          <Link
            href="/admin/tags"
            className={isActive("/admin/tags") ? "active-link" : ""}
          >
            <FaTags />
            <span className="menu-label"> مدیریت برچسب ها</span>
          </Link>

          <Link
            href="/admin/discountCodes"
            className={isActive("/admin/discountCodes") ? "active-link" : ""}
          >
            <FaPercentage />
            <span className="menu-label"> مدیریت کدهای تخفیف</span>
          </Link>

          <Link
            href="/admin/menus"
            className={isActive("/admin/menus") ? "active-link" : ""}
          >
            <FaTasks />
            <span className="menu-label">مدیریت منو ها</span>
          </Link>

          <Link
            href="/admin/payments"
            className={isActive("/admin/payments") ? "active-link" : ""}
          >
            <FaWallet />
            <span className="menu-label"> مدیریت پرداخت ها</span>
          </Link>
          <Link
            href="/admin/users"
            className={isActive("/admin/users") ? "active-link" : ""}
          >
            <FaUser />
            <span className="menu-label"> مدیریت کاربران </span>
          </Link>
        </Nav>
      </aside>
    </>
  );
};

export default Sidebar;
