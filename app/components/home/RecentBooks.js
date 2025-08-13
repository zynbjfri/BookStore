"use client";
import React, { useEffect, useRef, useState } from "react";
import ProductCard from "./ProductCard";
import { getRecentBooks } from "@/app/home/lib/getRecentBooks";
import Link from "next/link";
import { FaArrowLeft } from "react-icons/fa";
import { getCategories } from "@/app/home/lib/getCategories";

const RecentBooks = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    const fetchRecentBooks = async () => {
      try {
        const [data, categories] = await Promise.all([
          getRecentBooks(),
          getCategories(),
        ]);

        const audioCategory = categories.find((cat) => cat.name === "صوتی");

        const sorted = data
          .filter((book) => book.category !== audioCategory?._id)
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 10);

        setBooks(sorted);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentBooks();
  }, []);

  const scroll = (direction) => {
    const container = scrollRef.current;
    if (container) {
      const scrollAmount = 300;
      container.scrollBy({
        left: direction === "right" ? scrollAmount : -scrollAmount,
        behavior: "smooth",
      });
    }
  };

  if (loading) return <div>در حال بارگذاری کتاب‌ها...</div>;
  if (error) return <div>خطا در بارگذاری کتاب‌ها</div>;

  return (
    <section className="mb-3">
      <section className="container-xxl">
        <section className="row">
          <section className="col">
            <section className="content-wrapper bg-white p-3 rounded-2">
              <section className="content-header d-flex justify-content-between align-items-center">
                <h2 className="content-header-title">
                  <span>جدیدترین کتاب‌ها</span>
                </h2>
                <div className="text-center mt-4">
                  <Link
                    href="/products/newest"
                    className="text-decoration-none"
                  >
                    <p className="viwe">
                      مشاهده همه <FaArrowLeft />
                    </p>
                  </Link>
                </div>
              </section>

              <div className="position-relative">
                {/* دکمه سمت راست (رفتن به عقب) */}
                <button
                  onClick={() => scroll("left")}
                  className="scroll-btn scroll-btn-right"
                >
                  {">"}
                </button>

                {/* لیست کتاب‌ها */}
                <div
                  className="books-scroll d-flex overflow-auto py-2"
                  ref={scrollRef}
                >
                  {books.map((book) => (
                    <div
                      key={book._id}
                      style={{ minWidth: "200px", flexShrink: 0 }}
                    >
                      <ProductCard product={book} />
                    </div>
                  ))}
                </div>

                {/* دکمه سمت چپ (رفتن به جلو) */}
                <button
                  onClick={() => scroll("right")}
                  className="scroll-btn scroll-btn-left"
                >
                  {"<"}
                </button>
              </div>
            </section>
          </section>
        </section>
      </section>
    </section>
  );
};

export default RecentBooks;
