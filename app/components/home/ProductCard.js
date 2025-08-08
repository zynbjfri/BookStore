import Image from "next/image";
import Link from "next/link";
import React from "react";
import { FaCartPlus, FaHeadphones } from "react-icons/fa";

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
          {/* لینک فقط شامل تصویر، نام، توضیح و قیمت میشه */}
          <Link className="product-link" href={`/products/${product._id}`}>
            <section className="product-image" style={{ position: "relative" }}>
              <Image
                src={product.imageUrl}
                alt={product.name}
                width={200}
                height={250}
              />

              {(product.fileType === "mp3" || product.fileType === "wav") && (
                <FaHeadphones
                  style={{
                    position: "absolute",
                    top: 8,
                    right: 8,
                    color: "white",
                    backgroundColor: "rgba(0,0,0,0.6)",
                    borderRadius: "50%",
                    padding: "4px",
                    fontSize: "22px",
                  }}
                  title="محصول صوتی"
                />
              )}
            </section>

            <section className="mt-3">
              <h6 className="product-name">
                {product.name.length > 25
                  ? product.name.slice(0, 25) + "..."
                  : product.name}
              </h6>
              <p className="product-description">
                {product.description
                  ? product.description.length > 30
                    ? product.description.slice(0, 30) + "..."
                    : product.description
                  : "بدون توضیحات"}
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

          {/* دکمه افزودن به سبد خرید خارج از لینک قرار میگیره */}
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
