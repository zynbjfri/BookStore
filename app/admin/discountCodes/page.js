"use client";
import React, { useEffect, useState } from "react";
import GeneralError from "@/app/components/ui/GeneralError";
import Header from "@/app/components/ui/Header";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import Sidebar from "@/app/components/ui/Sidebar";
import Link from "next/link";
import { Col, Container, Row, Table } from "react-bootstrap";
import {
  AiOutlineDelete,
  AiOutlineEdit,
  AiOutlinePercentage,
} from "react-icons/ai";
import DateObject from "react-date-object";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

const DiscountCodes = () => {
  const [discounts, setDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // دریافت لیست کدهای تخفیف از API
    const fetchDiscount = async () => {
      setLoading(true);
      try {
        const response = await fetch("/api/discountCodes");
        if (!response.ok) throw new Error("مشکل در دریافت کدهای تخفیف");
        const data = await response.json();
        setDiscounts(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDiscount();
  }, []);

  // حذف کد تخفیف از لیست و سرور
  const handleDelete = async (id) => {
    try {
      await fetch(`/api/discountCodes/${id}`, { method: "DELETE" });
      setDiscounts(discounts.filter((d) => d._id !== id));
    } catch {
      setError("مشکلی در حذف کد تخفیف پیش آمد");
    }
  };

  return (
    <Container fluid>
      <Row className="vh-100">
        <Col md={3} className="p-0">
          <Sidebar />
        </Col>
        <Col md={9}>
          <Header />
          <main className="p-4">
            <div className="d-flex justify-content-between align-items-center m-3">
              <h4 className="my-4 d-flex align-items-center gap-2">
                مدیریت کدهای تخفیف
              </h4>
              <Link
                href="discountCodes/add"
                className="btn-custom-add mb-3 px-2 py-1 rounded"
              >
                <AiOutlinePercentage />
                افزودن کد تخفیف
              </Link>
            </div>
            {error && <GeneralError error={error} />}
            {loading ? (
              <LoadingSpinner />
            ) : (
              <Table striped bordered hover responsive>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>کد تخفیف</th>
                    <th>مقدار</th>
                    <th>نوع</th>
                    <th>تاریخ انقضا</th>
                    <th>وضعیت</th>
                    <th>عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {discounts.map((discount, index) => (
                    <tr key={discount._id}>
                      <td>{index + 1}</td>
                      <td>{discount.code}</td>
                      <td>
                        {discount.discountType === "percent"
                          ? `${discount.discountAmount}%`
                          : `${discount.discountAmount.toLocaleString()} تومان`}
                      </td>
                      <td>
                        {discount.discountType === "percent" ? "درصدی" : "نقدی"}
                      </td>
                      <td>
                        {discount.expiryDate
                          ? new DateObject({
                              date: discount.expiryDate,
                              calendar: persian,
                              locale: persian_fa,
                            }).format("YYYY/MM/DD")
                          : "-"}
                      </td>
                      <td>
                        {discount.status ? (
                          <div className="text-black rounded w-75 d-flex justify-content-center align-items-center mx-auto">
                            فعال
                          </div>
                        ) : (
                          <div className="text-danger rounded w-75 d-flex justify-content-center align-items-center mx-auto">
                            غیرفعال
                          </div>
                        )}{" "}
                      </td>
                      <td>
                        <div className="btn-group-inline">
                          <Link
                            href={`/admin/discountCodes/edit/${discount._id}`}
                            className="btn-custom-edit"
                          >
                            <AiOutlineEdit />
                          </Link>
                          <button
                            onClick={() => handleDelete(discount._id)}
                            className="btn-custom-delete"
                          >
                            <AiOutlineDelete />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </main>
        </Col>
      </Row>
    </Container>
  );
};

export default DiscountCodes;
