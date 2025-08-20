"use client";
import { useCart } from "@/app/context/CartContext";
import React, { useState } from "react";
import { useSession } from "next-auth/react";

const AddToCartButton = ({ productId, productDetails }) => {
  const { addToCart, error } = useCart();
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState(null);

  const handleAddToCart = async () => {
    if (session?.user?.role === "admin") {
      setLocalError("ادمین‌ها نمی‌توانند به سبد خرید اضافه کنند");
      return;
    }

    setLoading(true);
    setLocalError(null);

    try {
      await addToCart({
        id: productId,
        name: productDetails.name,
        price: productDetails.price,
        discountedPrice: productDetails.discountedPrice || 0,
        imageUrl: productDetails.imageUrl,
      });
    } catch (err) {
      setLocalError(err.message || "خطا در افزودن به سبد خرید");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="">
      <button
        onClick={handleAddToCart}
        disabled={loading || session?.user?.role === "admin"}
        className="d-block cart-add-btn"
      >
        {loading ? "در حال افزودن..." : "افزودن به سبد خرید"}
      </button>
      {localError && <p className="text-danger mt-3">{localError}</p>}
    </section>
  );
};

export default AddToCartButton;