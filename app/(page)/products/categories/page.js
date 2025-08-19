"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import ProductCard from "@/app/components/home/ProductCard";
import { usePageLoader } from "@/app/context/PageLoaderProvider";

import ProductPageWrapper from "@/app/components/home/ProductPageWrapper";

const ProductsByCategory = () => {
  const { startLoading, stopLoading } = usePageLoader();

  const searchParams = useSearchParams();
  const CategoryQuery = searchParams.get("q") || "";
  const [products, setProducts] = useState([]);

  useEffect(() => {
    if (!CategoryQuery.trim()) return;
    startLoading();
    const fetchProducts = async () => {
      try {
        const res = await fetch(`/api/products/byCategory?q=${CategoryQuery}`);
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
  }, [CategoryQuery]);

  let decodedQuery = "";
  try {
    decodedQuery = decodeURIComponent(CategoryQuery);
  } catch (e) {
    decodedQuery = CategoryQuery;
  }

  const cleanCategoryName = decodedQuery
    .replace(/%/g, "")
    .replace(/\d+/g, "")
    .replace(/[-_]/g, " ")
    .trim();

  return (
    <ProductPageWrapper>
      <section className=" content-wrapper">
        <section className="container-xxl">
          <section className="row">
            <section className="col">
              <section className="books-container">
                <section className="books-header">
                  <h5 className="content-header-title">
                    <p>
                      محصولات با دسته بندی:{" "}
                      <span className="custom-name-query ">
                        {cleanCategoryName}
                      </span>
                    </p>
                  </h5>
                  <Link href="/" className="viwe">
                    <span>بازگشت به صفحه اصلی</span> <FaArrowRight />
                  </Link>
                </section>

                {loading ? (
                  <p>در حال بارگذاری...</p>
                ) : products.length === 0 ? (
                  <p>محصولی با این دسته بندی یافت نشد.</p>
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
    </ProductPageWrapper>
  );
};

export default ProductsByCategory;
