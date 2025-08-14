import React from "react";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import ProductCard from "@/app/components/home/ProductCard";
import { getRecentBooks } from "@/app/home/lib/getRecentBooks";

const AudioBooks = async () => {
  const data = await getRecentBooks();

  // فیلتر فقط فایل‌های صوتی (mp3 یا wav)
  const filtered = data.filter(
    (item) => item.fileType === "mp3" || item.fileType === "wav"
  );

  const sorted = filtered.sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  return (
    <section className=" content-wrapper">
      <section className="books-container">
        <section className="books-header">
          <h2 className="content-header-title">
            <span>کتاب‌های صوتی</span>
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

export default AudioBooks;
