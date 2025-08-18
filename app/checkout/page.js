"use client";
import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import Link from "next/link";
import { IoInformationCircleOutline } from "react-icons/io5";

export default function Checkout() {
  const { cart, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [discountCode, setDiscountCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [discountError, setDiscountError] = useState("");
  const [isDiscountApplied, setIsDiscountApplied] = useState(false);

  useEffect(() => {
    if (cart && cart.discountPrice > 0) {
      setAppliedDiscount(cart.discountPrice);
      setIsDiscountApplied(true);
    }
  }, [cart]);

  if (!cart || cart.items.length === 0) {
    return (
      <main className="main-body">
        <section className="container-xxl text-center py-5">
          <h4>سبد خرید شما خالی هست</h4>
          <Link href="/" className="btn btn-primary mt-3">
            بازگشت به فروشگاه
          </Link>
        </section>
      </main>
    );
  }

  // محاسبه مجموع قیمت کالاها بدون تخفیف
  const totalPrice = cart.items.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  // محاسبه مجموع تخفیف کالاها
  const totalDiscountedPrice = cart.items.reduce(
    (total, item) =>
      total + (item.product?.discountedPrice || 0) * (item.quantity || 0),
    0
  );

  // مبلغ قابل پرداخت بعد از کسر تخفیف کالا + کد تخفیف
  const payableAmount = totalPrice - totalDiscountedPrice - appliedDiscount;

  const applyDiscount = async () => {
    if (isDiscountApplied) {
      setDiscountCode("شما قبلا کد تخفیف را اعمال کرده اید");
      return;
    }

    setDiscountError("");

    if (!discountCode.trim()) {
      setDiscountError("کد تخفیف را وارد کنید");
      return;
    }

    try {
      const res = await fetch("/api/discountCodes/home", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code: discountCode }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "کد تخفیف نا معتبر است");
      }

      setAppliedDiscount(data.discountPrice);
      setIsDiscountApplied(true);
    } catch (error) {
      setDiscountError(error.message || "مشکلی در اعمال کد تخفیف پیش آمده است");
    }
  };

  async function handleOrderSubmit() {
    setLoading(true);
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await res.json();

      if (!res.ok) {
        console.log(Error);
        throw new Error(data.message || "مشکلی در ثبت سفارش پیش آمده است");
      }

      alert("سفارش شما با موفقیت ثبت شد");

      clearCart();
    } catch (error) {
      alert(error.message || "مشکلی در ثبت سفارش پیش آمده است");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main id="main-body-one-col" className="main-body checkout-cart">
      <section className="mb-4">
        <section className="container-xxl">
          <section className="row">
            <section className="col">
              <section className="content-header">
                <section className="d-flex justify-content-between align-items-center">
                  <h1 className="content-header-title">
                    <span> پرداخت سفارش</span>
                  </h1>
                  <section className="content-header-link"></section>
                </section>
              </section>

              <section className="row mt-4">
                <section className="col-md-9">
                  <section className="content-wrapper bg-white p-3 rounded-2 mb-4">
                    <section className="content-header mb-3">
                      <section className="d-flex justify-content-between align-items-center">
                        <h4 className="content-header-title content-header-title-small text-header-cart">
                          کد تخفیف
                        </h4>
                        <section className="content-header-link"></section>
                      </section>
                    </section>

                    <section className=" d-flex align-items-center p-2 bg-alert-checkout rounded-2 mb-3 text-white">
                      <IoInformationCircleOutline
                        style={{ fontSize: "20px", marginLeft: "8px" }}
                      />
                      <section>کد تخفیف خود را در این بخش وارد کنید.</section>
                    </section>

                    <section className="row">
                      <section className="col-md-5">
                        <section className="input-group input-group-sm">
                          <input
                            type="text"
                            className="form-control"
                            value={discountCode}
                            onChange={(e) => setDiscountCode(e.target.value)}
                            placeholder="کد تخفیف را وارد کنید"
                            disabled={isDiscountApplied}
                          />
                          <button
                            className="bg-cart text-white text-decoration-none text-center border-0"
                            onClick={applyDiscount}
                            type="button"
                            disabled={isDiscountApplied}
                          >
                            اعمال کد
                          </button>
                        </section>
                        {discountError && (
                          <p className="text-danger mt-2">{discountError}</p>
                        )}
                      </section>
                    </section>
                  </section>
                  {cart.items.map((item) => {
                    return (
                      <section
                        className="cart-item d-md-flex py-3 border-bottom"
                        key={item.product._id}
                      >
                        <section className="align-self-start w-100">
                          <p className="fw-bold text-header-cart">
                            {item.product.name}
                          </p>
                          <p>تعداد : {item.quantity}</p>
                          <p className="fw-bold">
                            {(
                              item.product.price * item.quantity
                            ).toLocaleString()}{" "}
                            تومان
                          </p>
                        </section>
                      </section>
                    );
                  })}
                </section>
                <section className="col-md-3">
                  <section className="content-wrapper bg-white p-3 rounded-2 cart-total-price">
                    <section className="d-flex justify-content-between align-items-center">
                      <p className="text-muted">
                        قیمت کالاها({cart.items.length})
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
                      <p className="text-muted">مبلغ کد تخفیف </p>
                      <p className="text-danger">
                        {appliedDiscount.toLocaleString()} تومان
                      </p>
                    </section>

                    <section className="border-bottom mb-3"></section>

                    <section className="d-flex justify-content-between align-items-center">
                      <p className="text-muted">مبلغ قابل پرداخت</p>
                      <p className="fw-bold">
                        {payableAmount.toLocaleString()} تومان
                      </p>
                    </section>

                    <section>
                      <button
                        className="mt-3 bg-cart text-white text-decoration-none text-center border-0 px-3 py-1 rounded-2"
                        onClick={handleOrderSubmit}
                        disabled={loading}
                      >
                        {loading ? "درحال پردازش ..." : "ثبت سفارش"}
                      </button>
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
