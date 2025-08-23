"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import ProductCard from "@/app/components/home/ProductCard";
import { usePageLoader } from "@/app/context/PageLoaderProvider";
import ProductPageWrapper from "@/app/components/home/ProductPageWrapper";
import Pagination from "@/app/components/home/Pagination";
import { Col, Row } from "react-bootstrap";

const ProductsByAuthor = () => {
  const { startLoading, stopLoading } = usePageLoader();
  const searchParams = useSearchParams();
  const authorQuery = searchParams.get("q") || "";

  const [products, setProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    if (!authorQuery.trim()) return;
    startLoading();

    const fetchProducts = async () => {
      try {
        const res = await fetch(
          `/api/products/byAuthor?q=${encodeURIComponent(authorQuery)}`
        );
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
  }, [authorQuery]);

  const totalPages = Math.ceil(products.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProducts = products.slice(startIndex, endIndex);

  return (
    <Row>
      <Col md={3} style={{ paddingTop: "200px" }}>
        <ProductPageWrapper
          fetchFunction={() => getProductsByTag(tagQuery, filters)}
          onProductsChange={setProducts}
          // initialFilters={filters}
          showAuthor={true}
          showCategory={false}
          // onFilterChange={setFilters} // 👈 اضافه شد
        />
      </Col>
      <Col md={9} style={{ paddingTop: "200px" }}>
        <section className="books-container">
          <section className="content-wrapper p-3">
            <section className="books-header">
              <h5 className="content-header-title">
                <p>
                  محصولات نویسنده:{" "}
                  <span className="custom-name-query">{authorQuery}</span>
                </p>
              </h5>
              <Link href="/" className="viwe">
                <span>بازگشت به صفحه اصلی</span> <FaArrowRight />
              </Link>
            </section>

            {products.length === 0 ? (
              <p>هیچ محصولی از این نویسنده یافت نشد.</p>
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
      </Col>
    </Row>
  );
};

export default ProductsByAuthor;
