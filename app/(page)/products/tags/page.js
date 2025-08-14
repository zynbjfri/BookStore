"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import ProductCard from "@/app/components/home/ProductCard";

const ProductsByTag = () => {
  const searchParams = useSearchParams();
  const tagQuery = searchParams.get("q") || "";
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      if (!tagQuery.trim()) return;
      setLoading(true);
      try {
        const res = await fetch(
          `/api/products/byTag?q=${encodeURIComponent(tagQuery)}`
        );
        const data = await res.json();

        if (Array.isArray(data)) {
          setProducts(data);
        } else {
          setProducts([]);
          console.warn("داده‌ی غیرمنتظره از API:", data);
        }
      } catch (err) {
        console.error("خطا در دریافت محصولات:", err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [tagQuery]);

  return (
    <section className=" content-wrapper">
      <section className="container-xxl">
        <section className="row">
          <section className="col">
            <section className="books-container">
              <section className="books-header">
                <h5 className="content-header-title">
                  <span>
                    محصولات با برچسب:{" "}
                    <span className="custom-name-query text-black ">
                      {" "}
                      {tagQuery}
                    </span>
                  </span>
                </h5>
                <Link href="/" className="viwe">
                  <span>بازگشت به صفحه اصلی</span> <FaArrowRight />
                </Link>
              </section>

              {loading ? (
                <p>در حال بارگذاری...</p>
              ) : products.length === 0 ? (
                <p>محصولی با این برچسب یافت نشد.</p>
              ) : (
                <section className="books-grid">
                  {products.map((product) => (
                    <div key={product._id} className="col">
                      <ProductCard product={product} />
                    </div>
                  ))}
                </section>
              )}
            </section>
          </section>
        </section>
      </section>
    </section>
  );
};

export default ProductsByTag;
