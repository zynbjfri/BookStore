"use client";
import React, { useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import { getRecentBooks } from "@/app/home/lib/getRecentBooks";
import Link from "next/link";
import { FaArrowLeft } from "react-icons/fa";

const RecentBooks = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRecentBooks = async () => {
      try {
        const data = await getRecentBooks();
        if (!Array.isArray(data)) {
          throw new Error("داده‌های دریافتی معتبر نیستند");
        }

        const sorted = data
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
              <section className="books-scroll">
                {books.map((book) => (
                  <div
                    key={book._id}
                    style={{ minWidth: "200px", flexShrink: 0 }}
                  >
                    <ProductCard product={book} />
                  </div>
                ))}
              </section>
            </section>
          </section>
        </section>
      </section>
    </section>
  );
};

export default RecentBooks;
