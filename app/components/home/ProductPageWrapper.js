"use client";
import React, { useEffect, useState } from "react";
import Filters from "./Filters";
import SortDropdown from "./SortDropdown";
import { Container, Row, Col } from "react-bootstrap";

const ProductPageWrapper = ({
  fetchFunction,
  onFilterChange, // 👈 اضافه شد
  onProductsChange,
  initialFilters = {},
  showCategory = true,
  showAuthor = true,
}) => {
  const [products, setProducts] = useState([]);
  const [tags, setTags] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [sortOrder, setSortOrder] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        if (!fetchFunction) return;
        let data = await fetchFunction(filters);

        // مرتب‌سازی بر اساس sortOrder
        let sortedProducts = [...data];
        switch (sortOrder) {
          case "discount":
            sortedProducts = sortedProducts
              .filter(
                (p) =>
                  p.discountedPrice &&
                  p.discountedPrice > 0 &&
                  p.discountedPrice < p.price
              )
              .sort((a, b) => {
                const discountA = (a.price - a.discountedPrice) / a.price;
                const discountB = (b.price - b.discountedPrice) / b.price;
                return discountB - discountA; // بیشترین تخفیف اول
              });
            break;

          case "priceAsc":
            sortedProducts.sort((a, b) => a.price - b.price);
            break;
          case "priceDesc":
            sortedProducts.sort((a, b) => b.price - a.price);
            break;
          default:
            break;
        }

        setProducts(sortedProducts);
        if (onProductsChange) onProductsChange(sortedProducts);
      } catch (error) {
        console.error(error);
      }
    };

    fetchProducts();
  }, [filters, sortOrder]);

  useEffect(() => {
    const fetchTags = async () => {
      try {
        const res = await fetch("/api/tags");
        const data = await res.json();
        setTags(data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchTags();
  }, []);

  return (
    <Container>
      <Row className="mb-3">
        <Col>
          <Filters
            tags={tags}
            onFilterChange={(newFilters) => {
              setFilters(newFilters);
              if (onFilterChange) onFilterChange(newFilters); // 👈 اینجا درست شد
            }}
            showCategory={showCategory}
            showAuthor={showAuthor}
          />

          <div className="d-flex justify-content-center mb-3 mt-3 p-5">
            <SortDropdown sortOrder={sortOrder} onSortChange={setSortOrder} />
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default ProductPageWrapper;