import Link from "next/link";
import React from "react";
import { Nav } from "react-bootstrap";
import { FaHome, FaTags, FaBox } from "react-icons/fa";
const Sidebar = () => {
  return (
    <aside className="sidebar">

<div className="admin-profile text-center py-2 ">
        <img
          src="/avatar.png"
          alt="Admin Avatar"
          className="admin-avatar mb-2"
        />
        <h6 className="mb-0 text-white">علی امینیان</h6>
        <p className="mt-1 text-sm text-white-50">مدیریت پنل ادمین</p>
      </div>


      <Nav className="flex-column ">
        <Link href="/admin">
          <FaHome />
          داشبورد
        </Link>
        <Link href="/admin/categories">
          <FaTags />
          مدیریت دسته بندی ها
        </Link>
        <Link href="/admin/products">
          <FaBox />
           مدیریت محصولات
        </Link>
      </Nav>
    </aside>
  );
};

export default Sidebar;
