"use client";
import { useEffect } from "react";
import Link from "next/link";

export default function PaymentResult({
  status,
  amount,
  ref,
  redirectTo = "/user/wallet",
}) {
  const isSuccess = status === "success";
  const textClass = isSuccess ? "text-success" : "text-danger";
  const btnClass = isSuccess ? "btn btn-success w-100" : "btn btn-danger w-100";
  const title = isSuccess ? "پرداخت موفق" : "پرداخت ناموفق";
  const message = isSuccess
    ? "پرداخت شما با موفقیت انجام شد."
    : "متاسفانه تراکنش شما انجام نشد.";

  useEffect(() => {
    // جلوگیری از رفتن به صفحه قبلی با back و هدایت به کیف پول
    window.history.replaceState(null, "", window.location.href);

    const preventBack = () => {
      window.location.replace("/user/wallet");
    };

    window.addEventListener("popstate", preventBack);

    return () => {
      window.removeEventListener("popstate", preventBack);
    };
  }, []);

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
      <div
        className="card shadow-sm border-0 p-4"
        style={{ maxWidth: "500px", width: "100%" }}
      >
        <div className="text-center mb-3">
          <h2 className={`fw-bold ${textClass}`}>{title}</h2>
          <p className="mb-2">{message}</p>
          {isSuccess && ref && (
            <p className="mb-1">
              کد رهگیری: <strong>{ref}</strong>
            </p>
          )}
          {isSuccess && amount && (
            <p className="mb-3">
              مبلغ: {Number(amount).toLocaleString()} تومان
            </p>
          )}
        </div>
        <Link href={redirectTo} className={btnClass}>
          بازگشت به کیف پول
        </Link>
      </div>
    </div>
  );
}
