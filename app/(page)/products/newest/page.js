import React from "react";
import { getRecentBooks } from "@/app/home/lib/getRecentBooks";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import ProductCard from "@/app/components/home/ProductCard";

const NewBooksPage = async () => {
  const data = await getRecentBooks();

  const sorted = data.sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  return (
    <section className="container-lg py-5 margin-top">
      <section className="bg-white p-3 rounded-2 shadow-sm">
        {/* عنوان و لینک برگشت */}
        <section className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="content-header-title">
            <span>جدیدترین کتاب‌ها</span>
          </h2>
          <Link href="/" className="text-decoration-none viwe">
            <span>بازگشت به صفحه اصلی</span> <FaArrowRight />
          </Link>
        </section>

        {/* نمایش گرید ۴ تایی */}
        <section className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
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

export default NewBooksPage;
