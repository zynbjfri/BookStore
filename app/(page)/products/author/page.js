"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { FaArrowLeft } from "react-icons/fa";
import ProductCard from "@/app/components/home/ProductCard";

const ProductsByAuthor = () => {
  const searchParams = useSearchParams();
  const authorQuery = searchParams.get("q") || "";
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      if (!authorQuery.trim()) return;
      setLoading(true);
      try {
        const res = await fetch(
          `/api/products/byAuthor?q=${encodeURIComponent(authorQuery)}`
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
  }, [authorQuery]);

  return (
    <section className="mb-3 margin-top">
      <section className="container-xxl">
        <section className="row">
          <section className="col">
            <section className="content-wrapper bg-white p-3 rounded-2">
              <section className="content-header d-flex justify-content-between align-items-center">
                <h5 className="content-header-title">
                  <span>
                    محصولات نویسنده: <span className="custom-name-query text-black">{authorQuery}</span>
                  </span>
                </h5>
                <div className="text-center mt-4">
                  <Link href="/" className="text-decoration-none">
                    <p className="viwe">
                      بازگشت به صفحه اصلی <FaArrowLeft />
                    </p>
                  </Link>
                </div>
              </section>

              {loading ? (
                <p>در حال بارگذاری...</p>
              ) : products.length === 0 ? (
                <p>هیچ محصولی از این نویسنده یافت نشد.</p>
              ) : (
                <section className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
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

export default ProductsByAuthor;
