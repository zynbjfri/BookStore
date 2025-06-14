"use client";

import React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";

export default function RoleBasedDashboardLink({ className }) {
  const { data: session, status } = useSession();

  const role = session?.user?.role;

  if (!session) {
    return (
      <Link href="/auth/login" className={className ?? "btn btn-warning"}>
        ورود / ثبت‌نام
      </Link>
    );
  }

  if (role === "admin") {
    return (
      <Link href="/admin" className={className ?? "btn btn-primary"}>
        ورود به پنل ادمین
      </Link>
    );
  }

  if (role === "user") {
    return (
      <Link href="/user/dashboard" className={className ?? "btn btn-success"}>
        ورود به پنل کاربر
      </Link>
    );
  }

  // حالت پیش‌فرض اگر نقش ناشناخته بود
  return (
    <Link href="/login" className={className ?? "btn btn-secondary"}>
      ورود / ثبت‌نام
    </Link>
  );
}
