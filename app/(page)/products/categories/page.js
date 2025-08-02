"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { FaArrowLeft } from "react-icons/fa";
import ProductCard from "@/app/components/home/ProductCard";

const ProductsByCategory = () => {
  const searchParams = useSearchParams();
  const CategoryQuery = searchParams.get("q") || "";
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    console.log("CategoryQuery:", CategoryQuery);
    if (!CategoryQuery.trim()) return;

    const fetchProducts = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/products/byCategory?q=${CategoryQuery}`);

        console.log("Fetch response status:", res.status);

        const data = await res.json();
        console.log("Fetched data:", data);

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
  }, [CategoryQuery]);

  let decodedQuery = "";
  try {
    decodedQuery = decodeURIComponent(CategoryQuery);
  } catch (e) {
    decodedQuery = CategoryQuery; // اگه خطا داد، همون رشته اصلی رو بگیر
  }

  const cleanCategoryName = decodedQuery
    .replace(/%/g, "")
    .replace(/\d+/g, "")
    .replace(/[-_]/g, " ")
    .trim();

  return (
    <section className="mb-3">
      <section className="container-xxl">
        <section className="row">
          <section className="col">
            <section className="content-wrapper bg-white p-3 rounded-2">
              <section className="content-header d-flex justify-content-between align-items-center">
                <h5 className="content-header-title">
                  <span>
                    محصولات با دسته بندی:{" "}
                    <span className="fs-6 text-black">{cleanCategoryName}</span>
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
  );
};

export default ProductsByCategory;
