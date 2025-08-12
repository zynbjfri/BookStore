"use client";

import React, { useEffect, useState } from "react";

const About = () => {
  const [aboutHtml, setAboutHtml] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => {
        if (!res.ok) throw new Error("خطا در دریافت اطلاعات");
        return res.json();
      })
      .then((data) => {
        setAboutHtml(data.about || "<p>محتوایی یافت نشد.</p>");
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
      className="container px-3 my-4 text-justify leading-8 padding-top"
    >
      <h1 className="text-2xl font-bold mb-4">درباره کتابکده</h1>
      <div dangerouslySetInnerHTML={{ __html: aboutHtml }} />
    </div>
  );
};

export default About;
