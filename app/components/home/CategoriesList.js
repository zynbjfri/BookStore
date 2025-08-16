"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import * as FaIcons from "react-icons/fa";

const allowedCategories = [
  "صوتی",
  "رمان",
  "سرگرمی",
  "زبان خارجی",
  "کودک و نوجوان",
  "داستان کوتاه"
];

const iconMap = {
  صوتی: FaIcons.FaHeadphonesAlt,
  رمان: FaIcons.FaPenFancy,
  سرگرمی: FaIcons.FaGamepad,
  "زبان خارجی": FaIcons.FaLanguage,
  "داستان کوتاه": FaIcons.FaBookOpen,
  "کودک و نوجوان": FaIcons.FaChild,
  "کتاب درسی": FaIcons.FaGraduationCap,
};

const CategoriesList = () => {
  const [categories, setCategories] = useState([]);
  const [startIndex, setStartIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        const filtered = data.filter((cat) =>
          allowedCategories.includes(cat.name)
        );
        setCategories(filtered);
      })
      .catch((err) => {
        console.error("Error fetching categories:", err);
      });
  }, []);

  useEffect(() => {
    if (categories.length < 1) return;

    if (isPaused) return; // اگر pause است، تایمر نذار

    const interval = setInterval(() => {
      setStartIndex((prevIndex) => (prevIndex + 5) % categories.length);
    }, 1000);

    return () => clearInterval(interval);
  }, [categories, isPaused]);

  const handleCategoryClick = (name) => {
    router.push(`/products/categories?q=${encodeURIComponent(name)}`);
  };

  const visibleCategories = [...categories, ...categories].slice(
    startIndex,
    startIndex + 5
  );

  return (
    <div className="content-wrapper categories-list py-4 px-4 rounded-2 mx-3">
    <h6 className="text-center header-style" >
        دسته بندی منتخب
      </h6>
      <div
        style={{
          display: "flex",
          gap: "7rem",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {visibleCategories.length > 0 ? (
          visibleCategories.map((cat, idx) => {
            const Icon = iconMap[cat.name] || FaIcons.FaBook;
            return (
              <button
                key={`${cat._id}-${idx}`}
                onClick={() => handleCategoryClick(cat.name)}
                className="category-button"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
              >
                <div className="icon-wrapper">
                  <Icon size={48} />
                </div>
                <span className="category-label">{cat.name}</span>
              </button>
            );
          })
        ) : (
          <p className="status-message">در حال بارگذاری...</p>
        )}
      </div>
    </div>
  );
};

export default CategoriesList;
