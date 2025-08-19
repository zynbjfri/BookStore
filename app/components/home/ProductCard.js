import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react"; // ✅ useState اضافه شد
import { FaCartPlus, FaHeadphones, FaUser } from "react-icons/fa";
import { useCart } from "@/app/context/CartContext";

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const [localError, setLocalError] = useState(null);

  const hasDiscount =
    typeof product.discountedPrice === "number" &&
    product.discountedPrice > 0 &&
    product.discountedPrice < product.price;

  const finalPrice = hasDiscount
    ? product.price - product.discountedPrice
    : product.price;

  // ✅ تابع افزودن به سبد خرید
  const handleAddToCart = async (productId) => {
    setLocalError(null);
    try {
      await addToCart(productId, 1);
    } catch (err) {
      setLocalError("افزودن به سبد خرید با خطا مواجه شد");
    }
  };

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
                priority
              />

              {(product.fileType === "mp3" || product.fileType === "wav") && (
                <FaHeadphones className="audio-icon" title="محصول صوتی" />
              )}
            </section>

            <section className="mt-3">
              <h6 className="product-name">
                {product.name.length > 25
                  ? product.name.slice(0, 25) + "..."
                  : product.name}
              </h6>
              <p className="product-author">
                <FaUser title="نویسنده" className="me-1" />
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

          {/* دکمه افزودن به سبد خرید */}
          <button
            onClick={() => handleAddToCart(product._id)}
            data-bs-toggle="tooltip"
            data-bs-placement="left"
            title="افزودن به سبد خرید"
            className="add-to-cart-btn"
          >
            <FaCartPlus />
          </button>

          {/* نمایش خطا (اختیاری) */}
          {localError && <p className="text-danger mt-2">{localError}</p>}
        </section>
      </section>
    </section>
  );
};

export default ProductCard;
