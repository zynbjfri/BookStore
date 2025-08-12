"use client";

import React, { useEffect, useState } from "react";

// تابع ساده برای تبدیل تاریخ میلادی به شمسی (فقط تاریخ بدون ساعت)
function formatJalali(dateString) {
  if (!dateString) return "";

  const date = new Date(dateString);
  // استفاده از Intl.DateTimeFormat برای تاریخ شمسی
  try {
    const formatter = new Intl.DateTimeFormat("fa-IR-u-nu-latn", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    return formatter.format(date);
  } catch {
    // fallback
    return date.toLocaleDateString();
  }
}

const ShoppingGuide = () => {
  const [guideHtml, setGuideHtml] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => {
        if (!res.ok) throw new Error("خطا در دریافت اطلاعات");
        return res.json();
      })
      .then((data) => {
        setGuideHtml(data.shoppingGuide || "<p>محتوایی یافت نشد.</p>");
        setUpdatedAt(data.updatedAt || null);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <p className="text-center py-5">در حال بارگذاری...</p>;
  if (error) return <p className="text-center py-5 text-danger">{error}</p>;

  return (
    <div
      dir="rtl"
      className="container px-3 my-2 text-justify leading-8 padding-top"
    >
      <h1 className="text-2xl font-bold my-3">راهنمای خرید</h1>
      {updatedAt && (
        <p className="text-sm text-gray-500 mb-4">
          آخرین بروز رسانی : {formatJalali(updatedAt)}
        </p>
      )}
      <div dangerouslySetInnerHTML={{ __html: guideHtml }} />
    </div>
  );
};

export default ShoppingGuide;
