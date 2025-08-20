"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import { FaCartPlus, FaHeadphones, FaUser } from "react-icons/fa";
import { useCart } from "@/app/context/CartContext";

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const [localError, setLocalError] = useState(null);
  const [loading, setLoading] = useState(false);

  const hasDiscount =
    typeof product.discountedPrice === "number" &&
    product.discountedPrice > 0 &&
    product.discountedPrice < product.price;

  const finalPrice = hasDiscount
    ? product.price - product.discountedPrice
    : product.price;

  const handleAddToCart = async (productId) => {
    setLocalError(null);
    setLoading(true);
    try {
      await addToCart(productId, 1);
    } catch (err) {
      setLocalError("افزودن به سبد خرید با خطا مواجه شد");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="item">
      <section className="lazyload-item-wrapper">
        <section className="product flex flex-col items-center ">
          <Link
            className="product-link w-full"
            href={`/products/${product._id}`}
          >
            <section className="product-image relative">
              <Image
                src={product.imageUrl}
                alt={product.name || "محصول"}
                width={200}
                height={250}
                className="object-cover w-full"
                priority
              />

              {(product.fileType === "mp3" || product.fileType === "wav") && (
                <FaHeadphones
                  className="audio-icon absolute top-2 right-2"
                  title="محصول صوتی"
                  aria-label="محصول صوتی"
                />
              )}
            </section>

            <section className="mt-3">
              <h6 className="product-name">
                {product.name.length > 25
                  ? product.name.slice(0, 25) + "..."
                  : product.name}
              </h6>
              <p className="product-author flex items-center justify-center gap-1">
                <FaUser
                  className=" mx-1"
                  title="نویسنده"
                  aria-label="نویسنده"
                />
                {product.author ? product.author : "ناشناس"}
              </p>
            </section>

            <section className="product-price-wrapper flex items-center justify-center gap-2 mt-1">
              {hasDiscount ? (
                <>
                  <span className="product-price old-price line-through text-gray-500">
                    {product.price.toLocaleString()} تومان
                  </span>
                  <span className="product-price discounted-price font-bold text-red-600">
                    {finalPrice.toLocaleString()} تومان
                  </span>
                </>
              ) : (
                <span className="product-price font-bold">
                  {finalPrice === 0
                    ? "رایگان"
                    : `${finalPrice.toLocaleString()} تومان`}
                </span>
              )}
            </section>
          </Link>

          <button
            onClick={() => handleAddToCart(product._id)}
            disabled={loading}
            className="add-to-cart-btn"
          >
            {loading ? "در حال افزودن..." : <FaCartPlus />}
          </button>
          {localError && <p className="text-danger mt-2">{localError}</p>}
        </section>
      </section>
    </section>
  );
};

export default ProductCard;
