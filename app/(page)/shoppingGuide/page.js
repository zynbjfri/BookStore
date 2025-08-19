"use client";

import React, { useEffect, useState } from "react";
import { usePageLoader } from "@/app/context/PageLoaderProvider";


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

const ShoppingGuide = () => {
    const { startLoading, stopLoading } = usePageLoader();

  const [guideHtml, setGuideHtml] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    startLoading()
    fetch("/api/settings")
      .then((res) => {
        if (!res.ok) throw new Error("خطا در دریافت اطلاعات");
        return res.json();
      })
      .then((data) => {
        setGuideHtml(data.shoppingGuide || "<p>محتوایی یافت نشد.</p>");
        setUpdatedAt(data.updatedAt || null);
      })
      .catch((err) => {
        setError(err.message);
      }).finally(()=>{
        stopLoading()
      })
  }, []);

  if (error) return <p className="text-center py-5 text-danger">{error}</p>;

  return (
    <div dir="rtl" className="content-wrapper">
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
