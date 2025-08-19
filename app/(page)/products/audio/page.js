import React from "react";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import ProductCard from "@/app/components/home/ProductCard";
import { getAudioBooks } from "@/app/home/lib/getAudioBooks";
import ProductPageWrapper from "@/app/components/home/ProductPageWrapper";

const AudioBooks = async () => {
  const data = await getAudioBooks();

  // فیلتر فقط فایل‌های صوتی (mp3 یا wav)
  const filtered = data.filter(
    (item) => item.fileType === "mp3" || item.fileType === "wav"
  );

  const sorted = filtered.sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  return (
    <ProductPageWrapper>
      <section>
        <section className="books-container">
          <section className="content-wrapper p-3">
            <section className="books-header">
              <h2 className="content-header-title">
                <p>کتاب‌های صوتی</p>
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
      </section>
    </ProductPageWrapper>
  );
};

export default AudioBooks;
