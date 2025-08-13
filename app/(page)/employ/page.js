"use client";

import React, { useEffect, useState } from "react";

// تبدیل تاریخ میلادی به شمسی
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

const Employ = () => {
  const [employHtml, setEmployHtml] = useState("");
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
        setEmployHtml(data.employ || "<p>محتوایی یافت نشد.</p>");
        setUpdatedAt(data.updatedAt || null);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "خطای ناشناخته");
        setLoading(false);
      });
  }, []);

  if (loading) return <p className="text-center py-5">در حال بارگذاری...</p>;
  if (error) return <p className="text-center py-5 text-red-500">{error}</p>;

  return (
    <div dir="rtl" className="container px-4 my-6 text-justify leading-8 padding-top">
      {updatedAt && (
        <p className="text-sm text-gray-500 my-3">
          آخرین بروز رسانی : {formatJalali(updatedAt)}
        </p>
      )}
      <div dangerouslySetInnerHTML={{ __html: employHtml }} />
    </div>
  );
};

export default Employ;
