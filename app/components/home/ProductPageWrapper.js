"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Filters from "@/app/components/home/Filters";
import SortDropdown from "@/app/components/home/SortDropdown";
import { Container, Row, Col } from "react-bootstrap";

const ProductPageWrapper = ({ children }) => {
  const params = useParams();
  const slug = params?.slug;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);

  const [filters, setFilters] = useState({
    author: "",
    category: slug || "",
    minPrice: "",
    maxPrice: "",
  });

  const [sort, setSort] = useState("");

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (filters.author) queryParams.append("author", filters.author);
      if (filters.category) queryParams.append("category", filters.category);
      if (filters.minPrice) queryParams.append("minPrice", filters.minPrice);
      if (filters.maxPrice) queryParams.append("maxPrice", filters.maxPrice);
      if (sort) queryParams.append("sort", sort);

      const res = await fetch(`/api/products?${queryParams.toString()}`);
      const data = await res.json();
      setProducts(data);
    } catch (error) {
      console.error("خطا در دریافت محصولات:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();
      setCategories(data);
    } catch (error) {
      console.error("خطا در دریافت دسته‌بندی‌ها:", error);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [filters, sort]);

  useEffect(() => {
    setFilters((prev) => ({ ...prev, category: slug || "" }));
  }, [slug]);

  return (
    <Container className="pt-5">
      <section style={{ paddingTop: "110px" }}></section>
      <Row className="mb-3">
        <Col md={3}>
          <Filters categories={categories} onFilterChange={setFilters} />

          <div className="d-flex justify-content-center mb-3 mt-5 p-5">
            <SortDropdown onSortChange={setSort} />
          </div>
        </Col>

        <Col md={9}>
          {/* اینجا محتوای فرزندت میاد */}
          {children}
        </Col>
      </Row>
    </Container>
  );
};

export default ProductPageWrapper;
