"use client";
import React, { useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import { getDiscountedProducts } from "@/app/home/lib/getDiscountedProducts";
import Link from "next/link";
import { FaArrowLeft } from "react-icons/fa";

const DiscountedProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDiscountedProducts = async () => {
      try {
        const data = await getDiscountedProducts();
        if (!Array.isArray(data)) {
          throw new Error("داده‌های دریافتی معتبر نیستند");
        }
        const sorted = data
          // فرضاً مرتب‌سازی بر اساس مقدار تخفیف (discountAmount)
          .sort((a, b) => b.discountAmount - a.discountAmount)
          .slice(0, 10);

        setProducts(sorted);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDiscountedProducts();
  }, []);

  if (loading) return <div>در حال بارگذاری محصولات تخفیف‌دار...</div>;
  if (error) return <div>خطا در بارگذاری محصولات تخفیف‌دار</div>;

  return (
    <section className="mb-3">
      <section className="container-xxl">
        <section className="row">
          <section className="col">
            <section className="content-wrapper bg-white p-3 rounded-2">
              <section className="content-header d-flex justify-content-between align-items-center">
                <h2 className="content-header-title">
                  <span>کتاب های تخفیف‌دار</span>
                </h2>
                <div className="text-center mt-4">
                  <Link
                    href="/products/discount"
                    className="text-decoration-none"
                  >
                    <p className="viwe">
                      مشاهده همه <FaArrowLeft />
                    </p>
                  </Link>
                </div>
              </section>
              <section
                className="books-scroll"
                style={{
                  display: "flex",
                  overflowX: "auto",
                  gap: "16px",
                  padding: "10px 0",
                }}
              >
                {products.map((product) => (
                  <div
                    key={product._id}
                    style={{ minWidth: "200px", flexShrink: 0 }}
                  >
                    <ProductCard product={product} />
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

export default DiscountedProducts;
