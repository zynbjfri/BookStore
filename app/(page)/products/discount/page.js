import React from "react";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import ProductCard from "@/app/components/home/ProductCard";
import { getDiscountedProducts } from "@/app/home/lib/getDiscountedProducts";

const discountedBooks = async () => {
  const data = await getDiscountedProducts();

  const sorted = data.sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  return (
    <section className=" content-wrapper">
      <section className="books-container">
        <section className="books-header">
          <h2 className="content-header-title">
            <span>کتاب‌های تخفیف‌دار</span>
          </h2>
          <Link href="/" className="viwe">
            <span>بازگشت به صفحه اصلی</span> <FaArrowRight />
          </Link>
        </section>

        <section className="books-grid">
          {sorted.map((book) => (
            <div className="col" key={book._id}>
              <ProductCard product={book} />
            </div>
          ))}
        </section>
      </section>
    </section>
  );
};

export default discountedBooks;
