"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import ProductCard from "@/app/components/home/ProductCard";
import { usePageLoader } from "@/app/context/PageLoaderProvider";
import ProductPageWrapper from "@/app/components/home/ProductPageWrapper";
import Pagination from "@/app/components/home/Pagination";

const ProductsByCategory = () => {
  const { startLoading, stopLoading } = usePageLoader();
  const searchParams = useSearchParams();
  const CategoryQuery = searchParams.get("q") || "";
  const [products, setProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  useEffect(() => {
    if (!CategoryQuery.trim()) return;
    startLoading();
    const fetchProducts = async () => {
      try {
        const res = await fetch(`/api/products/byCategory?q=${CategoryQuery}`);
        const data = await res.json();

        if (Array.isArray(data)) {
          setProducts(data);
          setCurrentPage(1);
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

  const totalPages = Math.ceil(products.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProducts = products.slice(startIndex, endIndex);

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
      <section className="books-container">
        <section className="content-wrapper p-3">
          <section className="books-header">
            <h5 className="content-header-title">
              <p>
                محصولات با دسته بندی:{" "}
                <span className="custom-name-query">{cleanCategoryName}</span>
              </p>
            </h5>
            <Link href="/" className="viwe">
              <span>بازگشت به صفحه اصلی</span> <FaArrowRight />
            </Link>
          </section>

          {products.length === 0 ? (
            <p>محصولی با این دسته بندی یافت نشد.</p>
          ) : (
            <>
              <section className="books-grid">
                {currentProducts.map((product) => (
                  <div key={product._id} className="col">
                    <ProductCard product={product} />
                  </div>
                ))}
              </section>

              {totalPages > 1 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              )}
            </>
          )}
        </section>
      </section>
    </ProductPageWrapper>
  );
};

export default ProductsByCategory;
