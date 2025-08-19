import React from "react";
import { getRecentBooks } from "@/app/home/lib/getRecentBooks";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import ProductCard from "@/app/components/home/ProductCard";
import ProductPageWrapper from "@/app/components/home/ProductPageWrapper";

const NewBooks = async () => {
  const data = await getRecentBooks();

  const sorted = data.sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
  return (
    <ProductPageWrapper>
      <section>
        <section className="books-container">
          <section className="content-wrapper p-3">
            <section className="books-header">
              <h2 className="content-header-title">
                <p>جدیدترین کتاب‌ها</p>
              </h2>
              <Link href="/" className="viwe">
                <span>بازگشت به صفحه اصلی</span> <FaArrowRight />
              </Link>
            </section>
            {/* نمایش گرید ۴ تایی */}
            <section className="books-grid">
              {sorted.map((book) => (
                <div className="col" key={book._id}>
                  <ProductCard product={book} />
                </div>
              ))}
            </section>
          </section>
        </section>
      </section>
    </ProductPageWrapper>
  );
};

export default NewBooks;
