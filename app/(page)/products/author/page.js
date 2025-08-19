"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import ProductCard from "@/app/components/home/ProductCard";
import { usePageLoader } from "@/app/context/PageLoaderProvider";
import ProductPageWrapper from "@/app/components/home/ProductPageWrapper";

const ProductsByAuthor = () => {
  const { startLoading, stopLoading } = usePageLoader();

  const searchParams = useSearchParams();
  const authorQuery = searchParams.get("q") || "";
  const [products, setProducts] = useState([]);

  useEffect(() => {
    startLoading();
    const fetchProducts = async () => {
      if (!authorQuery.trim()) return;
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
        stopLoading();
      }
    };

    fetchProducts();
  }, [authorQuery]);

  return (
    <ProductPageWrapper>
      <section className=" content-wrapper">
        <section className="container-xxl">
          <section className="row">
            <section className="col">
              <section className="content-wrapper p-3">
                <section className="books-header">
                  <h5 className="content-header-title">
                    <p>
                      محصولات نویسنده:{" "}
                      <span className="custom-name-query ">{authorQuery}</span>
                    </p>
                  </h5>
                  <Link href="/" className="viwe">
                    <span>بازگشت به صفحه اصلی</span> <FaArrowRight />
                  </Link>
                </section>

                {loading ? (
                  <p>در حال بارگذاری...</p>
                ) : products.length === 0 ? (
                  <p>هیچ محصولی از این نویسنده یافت نشد.</p>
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
    </ProductPageWrapper>
  );
};

export default ProductsByAuthor;
