"use client";
import GeneralError from "@/app/components/ui/GeneralError";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { Table, Modal, Button } from "react-bootstrap";
import { Card, Badge } from "react-bootstrap";
import {
  FaDownload,
  FaHashtag,
  FaCalendarAlt,
  FaMoneyBillWave,
  FaEye,
} from "react-icons/fa";

const OrdersList = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/userPanel/order-list");
        if (!res.ok) setError("خطا در دریافت اطلاعات");

        const orderData = await res.json();
        orderData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        console.log(orderData);
        setOrders(orderData);
      } catch (err) {
        setError(err.message);
        console.log(err);
        console.log(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);
  const getStatusClass = (status) => {
    switch (status) {
      case "تکمیل شده":
        return "status success";
      case "لغو شده":
        return "status danger";
      default:
        return "status pending";
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center my-4">
        <h4>لیست سفارشات و دانلود ها :</h4>
      </div>

      {error && <GeneralError message={error} onClear={() => setError(null)} />}

      {loading ? (
        <LoadingSpinner />
      ) : orders.length === 0 && !error ? (
        <p className="text-center">هیچ سفارشی یافت نشد.</p>
      ) : (
        <>
          {orders.map((order, index) => (
            <div className="order-card" key={index}>
              <div className="order-header">
                <div className="order-info">
                  <div>
                    <FaHashtag /> کد پیگیری : {order.trackingCode}
                  </div>
                  <div>
                    <FaCalendarAlt /> تاریخ سفارش :{" "}
                    {new Date(order.createdAt).toLocaleDateString("fa-IR")}
                  </div>
                </div>
                <div className={getStatusClass(order.status)}>
                  {order.status}
                </div>
              </div>

              <div className="order-prices">
                <span>
                  مبلغ کل: {order.totalPrice.toLocaleString("fa-IR")} تومان
                </span>
                <span className="discount">
                  تخفیف: {order.discountPrice.toLocaleString("fa-IR")} تومان
                </span>
                <span className="final">
                  مبلغ نهایی: {order.finalPrice.toLocaleString("fa-IR")} تومان
                </span>
              </div>

              <div className="order-products">
                {order.items.map((item, idx) => (
                  <div className="product-card" key={idx}>
                    <img src={item.product.imageUrl} alt={item.product.name} />
                    <p>{item.product.name}</p>

                    <a
                      href={`/api/view-pdf?file=${encodeURIComponent(
                        item.product.fileUrl.split("/").pop()
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="download-btn"
                    >
                      <FaEye /> خواندن
                    </a>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </>
      )}
    </>
  );
};

export default OrdersList;
