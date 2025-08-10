"use client";

import React, { useEffect, useState } from "react";

// تابع تبدیل تاریخ به شمسی
function formatJalali(dateString) {
  if (!dateString) return "";

  const date = new Date(dateString);
  try {
    const formatter = new Intl.DateTimeFormat("fa-IR-u-nu-latn", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    return formatter.format(date);
  } catch {
    return date.toLocaleDateString();
  }
}

const Rules = () => {
  const [rulesHtml, setRulesHtml] = useState("");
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
        setRulesHtml(data.rules || "<p>محتوایی یافت نشد.</p>");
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
    <div dir="rtl" className="container px-3 my-2 text-justify padding-top">
      {updatedAt && (
        <p className="text-sm text-gray-500 my-3">
          آخرین بروز رسانی : {formatJalali(updatedAt)}
        </p>
      )}
      <div dangerouslySetInnerHTML={{ __html: rulesHtml }} />
    </div>
  );
};

export default Rules;
