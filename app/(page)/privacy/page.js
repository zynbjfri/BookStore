"use client";
import React, { useEffect, useState } from "react";

const Privacy = () => {
  const [privacyHtml, setPrivacyHtml] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => {
        if (!res.ok) throw new Error("خطا در دریافت اطلاعات");
        return res.json();
      })
      .then((data) => {
        setPrivacyHtml(data.privacy || "<p>محتوایی یافت نشد.</p>");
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
    <div dir="rtl" className="container px-3 my-4 text-justify padding-top">
      <div dangerouslySetInnerHTML={{ __html: privacyHtml }} />
    </div>
  );
};

export default Privacy;
