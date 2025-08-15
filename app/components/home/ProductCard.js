import Image from "next/image";
import Link from "next/link";
import React from "react";
import { FaCartPlus, FaHeadphones, FaUser } from "react-icons/fa";

const ProductCard = ({ product }) => {
  const hasDiscount =
    typeof product.discountedPrice === "number" &&
    product.discountedPrice > 0 &&
    product.discountedPrice < product.price;

  const finalPrice = hasDiscount
    ? product.price - product.discountedPrice
    : product.price;

  return (
    <section className="item">
      <section className="lazyload-item-wrapper">
        <section className="product">
          <Link className="product-link" href={`/products/${product._id}`}>
            <section className="product-image" style={{ position: "relative" }}>
              <Image
                src={product.imageUrl}
                alt={product.name}
                width={200}
                height={250}
              />

              {(product.fileType === "mp3" || product.fileType === "wav") && (
                <FaHeadphones className="audio-icon" title="محصول صوتی" />
              )}
            </section>

            <section className="mt-3 ms-3">
              <h6 className="product-name">
                {product.name.length > 25
                  ? product.name.slice(0, 25) + "..."
                  : product.name}
              </h6>
              <p className="product-author">
                <FaUser className="me-1"title="نویسنده" />
                {product.author ? product.author : "ناشناس"}
              </p>
            </section>

            <section
              className="product-price-wrapper"
              style={{ display: "flex", alignItems: "center", gap: "10px" }}
            >
              {hasDiscount ? (
                <>
                  <section className="product-price old-price">
                    {product.price.toLocaleString()} تومان
                  </section>
                  <section className="product-price discounted-price">
                    {finalPrice.toLocaleString()} تومان
                  </section>
                </>
              ) : (
                <section className="product-price">
                  {product.price.toLocaleString()} تومان
                </section>
              )}
            </section>
          </Link>

          <a
            href="#"
            data-bs-toggle="tooltip"
            data-bs-placement="left"
            title="افزودن به سبد خرید"
            className="add-to-cart-btn"
          >
            <FaCartPlus />
          </a>
        </section>
      </section>
    </section>
  );
};

export default ProductCard;
