"use client";
import { useCart } from "@/app/context/CartContext";
import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

const AddToCartButton = ({ productId, productDetails }) => {
  const { cart, addToCart, error } = useCart();
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [isInCart, setIsInCart] = useState(false);
  const [hasPurchased, setHasPurchased] = useState(false);

  // چک کردن سبد خرید
  useEffect(() => {
    if (cart) {
      setIsInCart(cart.items.some((item) => item.product?._id === productId));
    }
  }, [cart, productId]);

  // چک کردن خرید قبلی
  useEffect(() => {
    if (session?.user && session.user.role !== "admin") {
      const checkPurchase = async () => {
        setLoading(true);
        try {
          const res = await fetch(`/api/order/check?productId=${productId}`, {
            credentials: "include",
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error);
          setHasPurchased(data.hasPurchased);
        } catch (error) {
          console.error("Error checking purchase:", error);
          setLocalError("خطا در بررسی وضعیت خرید");
        } finally {
          setLoading(false);
        }
      };
      checkPurchase();
    }
  }, [session, productId]);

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

  let buttonContent;
  if (hasPurchased) {
    buttonContent = (
      <Link href="/orders">
        <button
          className="d-block cart-add-btn bg-green-500 text-white p-2 rounded hover:bg-green-600 disabled:opacity-50"
          disabled={loading}
        >
          رفتن به سفارشات و خواندن
        </button>
      </Link>
    );
  } else if (isInCart) {
    buttonContent = (
      <Link href="/cart">
        <button
          className="d-block cart-add-btn bg-gray-500 text-white p-2 rounded hover:bg-gray-600 disabled:opacity-50"
          disabled={loading}
        >
          مشاهده سبد خرید و پرداخت
        </button>
      </Link>
    );
  } else {
    buttonContent = (
      <button
        onClick={handleAddToCart}
        disabled={loading || session?.user?.role === "admin"}
        className="d-block cart-add-btn bg-blue-500 text-white p-2 rounded hover:bg-blue-600 disabled:opacity-50"
      >
        {loading ? "در حال افزودن..." : "افزودن به سبد خرید"}
      </button>
    );
  }

  return (
    <section className="">
      {buttonContent}
      {localError && <p className="text-danger mt-3">{localError}</p>}
      {error && <p className="text-danger mt-3">{error}</p>}
    </section>
  );
};

export default AddToCartButton;