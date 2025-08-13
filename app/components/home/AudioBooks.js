"use client";
import React, { useEffect, useRef, useState } from "react";
import ProductCard from "./ProductCard";
import Link from "next/link";
import { FaArrowLeft } from "react-icons/fa";
import { getProducts } from "@/app/home/lib/getAudioBooks";
import { getCategories } from "@/app/home/lib/getCategories";

const AudioBooks = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // اول دسته‌ها رو بگیر
        const categories = await getCategories();
        // پیدا کردن دسته صوتی
        const audioCategory = categories.find((cat) => cat.name === "صوتی");
        if (!audioCategory) throw new Error("دسته صوتی پیدا نشد");

        // بعد محصولات رو بگیر
        const products = await getProducts();

        if (!Array.isArray(products)) {
          throw new Error("داده‌های محصولات نامعتبر است");
        }

        // فیلتر بر اساس category id دسته صوتی
        const filtered = products
          .filter((product) => product.category === audioCategory._id)
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 10);

        setBooks(filtered);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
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

  if (loading) return <div>در حال بارگذاری کتاب‌های صوتی...</div>;
  if (error) return <div>خطا در بارگذاری کتاب‌های صوتی: {error}</div>;

  return (
    <section className="mb-3">
      <section className="container-xxl">
        <section className="row">
          <section className="col">
            <section className="content-wrapper bg-white p-3 rounded-2">
              <section className="content-header d-flex justify-content-between align-items-center">
                <h2 className="content-header-title">
                  <span>کتاب‌های صوتی</span>
                </h2>
                <div className="text-center mt-4">
                  <Link href="/products/audio" className="text-decoration-none">
                    <p className="viwe">
                      مشاهده همه <FaArrowLeft />
                    </p>
                  </Link>
                </div>
              </section>

              <div className="position-relative">
                <button
                  onClick={() => scroll("left")}
                  className="scroll-btn scroll-btn-right"
                >
                  {">"}
                </button>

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

export default AudioBooks;
