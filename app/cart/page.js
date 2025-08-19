"use client";

import Link from "next/link";
import { useCart } from "../context/CartContext";
import Image from "next/image";
import { useState } from "react";
import { FaTrash } from "react-icons/fa";
import "./../styles/cart.css";

export default function Cart() {
  const { cart, removeFromCart, increaseQuantity, decreaseQuantity, error } =
    useCart();
  const [loadingItem, setLoadingItem] = useState(null);

  if (!cart || cart.items.length === 0)
    return (
      <main className="main-body empty-cart">
        <section className="container-xxl text-center py-5">
          <h4 className="m-4">سبد خرید شما خالی هست</h4>
          <Link
            href="/"
            className="bg-cart text-white text-decoration-none text-center mt-5 p-2 rounded-1"
          >
            بازگشت به فروشگاه
          </Link>
        </section>
      </main>
    );

  // // محاسبه مجموع قیمت کالاها بدون تخفیف
  const totalPrice = cart.items.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  // مجموع تخفیف کالاها
  const totalDiscountedPrice = cart.items.reduce(
    (total, item) =>
      total + (item.product?.discountedPrice || 0) * (item.quantity || 0),
    0
  );

  // مبلغ قابل پرداخت بعد از تخفیف
  const payableAmount = totalPrice - totalDiscountedPrice;

  return (
    <main id="main-body-one-col" className="main-body cart-body">
      <section className="mb-4">
        <section className="container-xxl">
          <section className="row">
            <section className="col">
              <section className="content-header">
                <section className="d-flex justify-content-between align-items-center">
                  <h2 className="content-header-title">
                    <span>سبد خرید شما</span>
                  </h2>
                  <section className="content-header-link"></section>
                </section>
              </section>

              <section className="row mt-4">
                <section className="col-md-9 mb-3">
                  <section className="content-wrapper bg-white p-3 rounded-2">
                    {error && <span className="text-danger">{error}</span>}
                    {cart.items.map((item) => {
                      return (
                        <section
                          className="cart-item d-md-flex py-3"
                          key={item.product?._id || item._id}
                        >
                          <section className="cart-img align-self-start flex-shrink-1">
                            {item.product?.imageUrl ? (
                              <Image
                                src={item.product?.imageUrl}
                                width={80}
                                height={130}
                                alt={item.product?.name}
                                priority
                              />
                            ) : (
                              <span>تصویر موجود نیست</span>
                            )}
                          </section>
                          <section className="align-self-start w-100 mt-3 ms-3">
                            <p className="fw-bold">
                              {item.product?.name || "محصول نا مشخص"}
                            </p>
                            <section className="mt-4 d-flex">
                              <section className="cart-product-number d-inline-block me-4">
                                <button
                                  className="cart-number-down"
                                  type="button"
                                  disabled={
                                    item.quantity <= 1 ||
                                    loadingItem === item.product?._id
                                  }
                                  onClick={async () => {
                                    setLoadingItem(item.product?._id);
                                    await decreaseQuantity(item.product?._id);
                                    setLoadingItem(null);
                                  }}
                                >
                                  {loadingItem === item.product?._id
                                    ? "..."
                                    : "-"}
                                </button>

                                <input
                                  type="number"
                                  value={item.quantity}
                                  readOnly
                                />

                                <button
                                  className="cart-number-up"
                                  type="button"
                                  disabled={loadingItem === item.product?._id}
                                  onClick={async () => {
                                    setLoadingItem(item.product?._id);
                                    await increaseQuantity(item.product?._id);
                                    setLoadingItem(null);
                                  }}
                                >
                                  {loadingItem === item.product?._id
                                    ? "..."
                                    : "+"}
                                </button>
                              </section>
                              <section className="mt-2">
                                <section className="text-nowrap fw-bold text-header-cart ">
                                  {item.product?.price?.toLocaleString()}
                                  تومان
                                </section>
                              </section>
                            </section>
                          </section>

                          <section className="align-self-end flex-shrink-1 d-flex">
                            <a
                              className="text-decoration-none ms-4 cart-delete d-flex me-2"
                              onClick={(e) => {
                                e.preventDefault();
                                removeFromCart(item.product?._id);
                              }}
                            >
                              <FaTrash
                                style={{
                                  fontSize: "15px",
                                  margin: "0 8px",
                                }}
                              />{" "}
                              حذف
                            </a>
                          </section>
                        </section>
                      );
                    })}
                  </section>
                </section>
                <section className="col-md-3">
                  <section className="content-wrapper bg-white p-3 rounded-2 cart-total-price">
                    <section className="d-flex justify-content-between align-items-center">
                      <p className="text-muted">
                        قیمت کالاها ({cart.items.length})
                      </p>
                      <p className="text-muted">
                        {totalPrice.toLocaleString()} تومان
                      </p>
                    </section>
                    <section className="d-flex justify-content-between align-items-center">
                      <p className="text-muted">تخفیف کالاها</p>
                      <p className="text-danger fw-bolder">
                        {totalDiscountedPrice.toLocaleString()} تومان
                      </p>
                    </section>

                    <section className="border-bottom mb-3"></section>
                    <section className="d-flex justify-content-between align-items-center">
                      <p className="text-muted">جمع سبد خرید</p>
                      <p className="fw-bolder">
                        {payableAmount.toLocaleString()}
                        تومان
                      </p>
                    </section>
                    <section className="">
                      <Link
                        href="/checkout"
                        className="bg-cart text-white text-decoration-none text-center rounded-2 py-1  d-block"
                      >
                        تکمیل فرآیند خرید
                      </Link>
                    </section>
                  </section>
                </section>
              </section>
            </section>
          </section>
        </section>
      </section>
    </main>
  );
}
