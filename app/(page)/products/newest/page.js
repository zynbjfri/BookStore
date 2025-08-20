"use client";
import React, { useState, useEffect } from "react";
import { getRecentBooks } from "@/app/home/lib/getRecentBooks";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import ProductCard from "@/app/components/home/ProductCard";
import ProductPageWrapper from "@/app/components/home/ProductPageWrapper";
import Pagination from "@/app/components/home/Pagination";

const NewBooks = () => {
  const [books, setBooks] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 9;
  const totalPages = Math.ceil(books.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentBooks = books.slice(startIndex, endIndex);

  useEffect(() => {
    const fetchBooks = async () => {
      const data = await getRecentBooks();
      const sorted = data.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
      setBooks(sorted);
    };
    fetchBooks();
  }, []);

  return (
    <ProductPageWrapper>
      <section className="books-container">
        <section className="content-wrapper p-3">
          <section className="books-header">
            <h2 className="content-header-title ">جدیدترین کتاب‌ها</h2>
            <Link href="/" className="viwe">
              <span>بازگشت به صفحه اصلی</span> <FaArrowRight />
            </Link>
          </section>

          {/* نمایش گرید کتاب‌ها */}
          <section className="books-grid ">
            {currentBooks.map((book) => (
              <ProductCard key={book._id} product={book} />
            ))}
          </section>

          {/* Pagination */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </section>
      </section>
    </ProductPageWrapper>
  );
};

export default NewBooks;
