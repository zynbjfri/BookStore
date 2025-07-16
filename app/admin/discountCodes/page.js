"use client";
import { useEffect, useState } from "react";
import GeneralError from "@/app/components/ui/GeneralError";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
<<<<<<< HEAD
import Sidebar from "@/app/components/ui/Sidebar";
import Header from "@/app/components/ui/Header";
import Link from "next/link";
import { Container, Row, Col, Table, Modal, Button } from "react-bootstrap";
=======
import Link from "next/link";
import { Table } from "react-bootstrap";
>>>>>>> main
import {
  AiOutlineDelete,
  AiOutlineEdit,
  AiOutlinePercentage,
  AiOutlineEye,
} from "react-icons/ai";
import DateObject from "react-date-object";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

const DiscountCodes = () => {
  const [discounts, setDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedDiscount, setSelectedDiscount] = useState(null);

  useEffect(() => {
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

  const handleDelete = async (id) => {
    try {
      await fetch(`/api/discountCodes/${id}`, { method: "DELETE" });
      setDiscounts(discounts.filter((d) => d._id !== id));
    } catch {
      setError("مشکلی در حذف کد تخفیف پیش آمد");
    }
  };

  const handleShowDetails = (discount) => {
    setSelectedDiscount(discount);
    setShowDetailsModal(true);
  };

  const handleCloseModal = () => {
    setSelectedDiscount(null);
    setShowDetailsModal(false);
  };

  return (
<<<<<<< HEAD
    <Container fluid>
      <Row className="vh-100">
        <Col md={3} className="p-0">
          <Sidebar />
        </Col>
        <Col md={9}>
          <Header />
          <main className="p-4">
            <div className="d-flex justify-content-between align-items-center m-3">
              <h4 className="my-4">مدیریت کدهای تخفیف</h4>
              <Link
                href="/admin/discountCodes/add"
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
                    <th>کد</th>
                    <th>مقدار</th>
                    <th>نوع</th>
                    <th>تاریخ انقضا</th>
                    <th>وضعیت</th>
                    <th>عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {discounts.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center text-muted py-3">
                        کدی ثبت نشده است.
                      </td>
                    </tr>
                  ) : (
                    discounts.map((discount, index) => (
                      <tr key={discount._id}>
                        <td>{index + 1}</td>
                        <td>{discount.code}</td>
                        <td>
                          {discount.discountType === "percent"
                            ? `${discount.discountAmount}%`
                            : `${discount.discountAmount.toLocaleString()} تومان`}
                        </td>
                        <td>
                          {discount.discountType === "percent"
                            ? "درصدی"
                            : "نقدی"}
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
                            <span >فعال</span>
                          ) : (
                            <span className="text-danger">غیرفعال</span>
                          )}
                        </td>
                        <td>
                          <div className="d-flex justify-content-center gap-2">
                            <button
                              onClick={() => handleShowDetails(discount)}
                              className="btn-custom-file"
                            >
                              <AiOutlineEye />{" "}
                            </button>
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
                    ))
                  )}
                </tbody>
              </Table>
            )}
          </main>
        </Col>
      </Row>

      {/* Modal جزئیات */}
      <Modal show={showDetailsModal} onHide={handleCloseModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>جزئیات کد تخفیف</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedDiscount ? (
            <table className="table table-bordered text-center">
              <tbody>
                <tr>
                  <th>کد</th>
                  <td>{selectedDiscount.code}</td>
                </tr>
                <tr>
                  <th>وضعیت</th>
                  <td>{selectedDiscount.status ? "فعال" : "غیرفعال"}</td>
                </tr>
                <tr>
                  <th>نوع</th>
                  <td>
                    {selectedDiscount.discountType === "percent"
                      ? "درصدی"
                      : "نقدی"}
                  </td>
                </tr>
                <tr>
                  <th>مقدار</th>
                  <td>
                    {selectedDiscount.discountType === "percent"
                      ? `${selectedDiscount.discountAmount}%`
                      : `${selectedDiscount.discountAmount.toLocaleString()} تومان`}
                  </td>
                </tr>
                <tr>
                  <th>تاریخ ایجاد</th>
                  <td>
                    {selectedDiscount.createdAt
                      ? new DateObject({
                          date: selectedDiscount.createdAt,
                          calendar: persian,
                          locale: persian_fa,
                        }).format("YYYY/MM/DD")
                      : "-"}
                  </td>
                </tr>
                <tr>
                  <th>تاریخ انقضا</th>
                  <td>
                    {selectedDiscount.expiryDate
                      ? new DateObject({
                          date: selectedDiscount.expiryDate,
                          calendar: persian,
                          locale: persian_fa,
                        }).format("YYYY/MM/DD")
                      : "-"}
                  </td>
                </tr>

                <tr>
                  <th>شناسه</th>
                  <td>{selectedDiscount._id}</td>
                </tr>
              </tbody>
            </table>
          ) : (
            <p>اطلاعاتی برای نمایش وجود ندارد.</p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            بستن
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
=======
    <>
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
        <Table striped bordered hover responsive className="align-middle custom-table">
          <thead className="custom-header">
            <tr className="text-center">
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
              <tr key={discount._id} className="text-center">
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
    </>
>>>>>>> main
  );
};

export default DiscountCodes;
