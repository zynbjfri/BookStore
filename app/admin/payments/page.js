"use client";
import GeneralError from "@/app/components/ui/GeneralError";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import { useEffect, useState } from "react";
import { Button, Modal, Table } from "react-bootstrap";

const Payments = () => {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState([]);
  const [hasFetchOnce, setHasFetchOnce] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedPayments, setSelectedPayments] = useState(null);

  useEffect(() => {
    const fetchPayment = async () => {
      try {
        const res = await fetch("/api/payments");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            setPayments(data);
            setError("");
          } else {
            setError("داده‌های دریافتی نامعتبر است.");
          }
        } else {
          setError("در دریافت اطلاعات مشکلی رخ داد.");
        }
      } catch (err) {
        console.error("خطا در گرفتن لیست پرداخت ها", err);
        setError("در دریافت اطلاعات مشکلی رخ داد.");
      } finally {
        setLoading(false);
        setHasFetchOnce(true);
      }
    };
    fetchPayment();
  }, []);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        setSuccess("");
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [success]);

  const handleShowModal = (payment) => {
    setSelectedPayments(payment);
    setShowDeleteModal(true);
  };

  const handleCloseModal = () => {
    setSelectedPayments(null);
    setShowDeleteModal(false);
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center m-3">
        <h4 className="my-4">مدیریت پرداخت ها</h4>
      </div>
      {success && <div className="alert alert-success">{success}</div>}
      {error && <GeneralError error={error} />}
      {loading && !hasFetchOnce ? (
        <LoadingSpinner />
      ) : (
        <Table
          striped
          bordered
          hover
          responsive
          className="align-middle custom-table"
        >
          <thead className="custom-header">
            <tr className="text-center">
              <th>شناسه</th>
              <th className="text-center">کد پیگیری</th>
              <th className="text-center align-middle"> کاربر</th>
              <th className="text-center align-middle">محصول </th>
              <th className="text-center align-middle"> مبلغ </th>
              <th className="text-center align-middle"> تاریخ </th>
              <th className="text-center align-middle">وضعیت پرداخت</th>
              <th className="text-center align-middle">روش پرداخت</th>
              <th className="text-center align-middle">-</th>
            </tr>
          </thead>

          <tbody>
            {hasFetchOnce && payments.length === 0 ? (
              <tr>
                <td colSpan="9" className="text-center text-muted py-4">
                  هیچ تاریخچه پرداختی وجود ندارد.
                </td>
              </tr>
            ) : (
              payments.map((payment, index) => (
                <tr key={payment._id} className="text-center">
                  <td>{index + 1}</td>
                  <td className="text-center align-middle">
                    {payment.transactionId}
                  </td>
                  <td className="text-center align-middle">
                    {payment.user?.username || "-"}
                  </td>
                  <td className="text-center align-middle">
                    {payment.type === "wallet"
                      ? "شارژ کیف پول"
                      : payment.product?.name || "-"}
                  </td>
                  <td className="text-center align-middle">
                    {payment.amount.toLocaleString()} تومان
                  </td>
                  <td>
                    {payment.status === "paid" && payment.paidAt
                      ? new Date(payment.paidAt).toLocaleString("fa-IR")
                      : "-"}
                  </td>

                  <td className="text-center align-middle">
                    <span
                      className={`px-2 py-1 rounded text-white text-sm ${
                        payment.status === "paid"
                          ? "bg-success"
                          : payment.status === "failed"
                          ? "bg-danger"
                          : "bg-warning text-dark"
                      }`}
                    >
                      {payment.status === "paid"
                        ? "موفق"
                        : payment.status === "failed"
                        ? "ناموفق"
                        : "در انتظار"}
                    </span>
                  </td>
                  <td className="text-center align-middle">{payment.method}</td>
                  <td className="text-center align-middle">
                    <div className="btn-group-inline text-center">
                      <a
                        role="button"
                        onClick={() => handleShowModal(payment)}
                        className="text-decoration-underline text-primary"
                      >
                        جزییات بیشتر
                      </a>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      )}
      <Modal show={showDeleteModal} onHide={handleCloseModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>جزئیات پرداخت</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedPayments && (
            <div className="card shadow-sm">
              <div className="card-body">
                {/* بخش اطلاعات پرداخت */}
                <h5 className="border-bottom pb-2 text-primary">
                  اطلاعات پرداخت
                </h5>
                  <Table
                    striped
                    bordered
                    hover
                    responsive
                    className="align-middle custom-table"
                  >
                    <tbody>
                      <tr>
                        <th>کد پیگیری</th>
                        <td>{selectedPayments.transactionId || "-"}</td>
                      </tr>
                      <tr>
                        <th>مبلغ پرداخت شده</th>
                        <td>
                          {selectedPayments.amount?.toLocaleString()} تومان
                        </td>
                      </tr>
                      <tr>
                        <th>نوع پرداخت</th>
                        <td>
                          {selectedPayments.type === "wallet"
                            ? "شارژ کیف پول"
                            : "خرید محصول"}
                        </td>
                      </tr>
                      <tr>
                        <th>وضعیت پرداخت</th>
                        <td
                          className={
                            selectedPayments.status === "paid"
                              ? "text-success fw-bold"
                              : selectedPayments.status === "failed"
                              ? "text-danger fw-bold"
                              : "text-warning fw-bold"
                          }
                        >
                          {selectedPayments.status === "paid"
                            ? "موفق"
                            : selectedPayments.status === "failed"
                            ? "ناموفق"
                            : "در انتظار"}
                        </td>
                      </tr>
                      <tr>
                        <th>تاریخ ثبت</th>
                        <td>
                          {new Date(selectedPayments.createdAt).toLocaleString(
                            "fa-IR"
                          )}
                        </td>
                      </tr>
                      <tr>
                        <th>زمان پرداخت</th>
                        <td>
                          {selectedPayments.paidAt
                            ? new Date(selectedPayments.paidAt).toLocaleString(
                                "fa-IR"
                              )
                            : "-"}
                        </td>
                      </tr>
                      <tr>
                        <th>شماره کارت (ماسک‌شده)</th>
                        <td>{selectedPayments.cardNumberMasked || "-"}</td>
                      </tr>
                      <tr>
                        <th>IP</th>
                        <td>{selectedPayments.ipAddress || "-"}</td>
                      </tr>
                      <tr>
                        <th>توضیحات</th>
                        <td>{selectedPayments.description || "-"}</td>
                      </tr>
                      <tr>
                        <th>پاسخ درگاه</th>
                        <td>
                          <pre className="text-start bg-light p-2 rounded">
                            {JSON.stringify(
                              selectedPayments.gatewayResponse,
                              null,
                              2
                            )}
                          </pre>
                        </td>
                      </tr>
                      {selectedPayments.errorMessage && (
                        <tr>
                          <th className="text-danger">خطای درگاه</th>
                          <td className="text-danger">
                            {selectedPayments.errorMessage}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                {/* بخش اطلاعات محصول */}
                {selectedPayments.product && (
                  <>
                    <h5 className="border-bottom pb-2 mt-4 text-primary">
                      اطلاعات محصول
                    </h5>
                    <div className="mb-3 text-center">
                      <img
                        src={selectedPayments.product.imageUrl}
                        alt={selectedPayments.product.name}
                        className="rounded shadow-sm mb-2"
                        style={{
                          maxWidth: "180px",
                          maxHeight: "180px",
                          objectFit: "cover",
                        }}
                      />
                      <h5 className="mt-2">{selectedPayments.product.name}</h5>
                      <a
                        href={`/products/${selectedPayments.product._id}`}
                        target="_blank"
                        className="btn btn-sm btn-outline-primary mt-2"
                      >
                        مشاهده محصول
                      </a>
                    </div>
                      <Table
                        striped
                        bordered
                        hover
                        responsive
                        className="align-middle custom-table"
                      >
                        <tbody>
                          <tr>
                            <th>قیمت</th>
                            <td>
                              {typeof selectedPayments.product
                                ?.discountedPrice === "number" ? (
                                <>
                                  <span className="text-muted text-decoration-line-through me-2">
                                    {selectedPayments.product.price?.toLocaleString()}{" "}
                                    تومان
                                  </span>
                                  <span className="text-success fw-bold">
                                    {selectedPayments.product.discountedPrice?.toLocaleString()}{" "}
                                    تومان
                                  </span>
                                </>
                              ) : (
                                <span className="fw-bold">
                                  {selectedPayments.product.price?.toLocaleString()}{" "}
                                  تومان
                                </span>
                              )}
                            </td>
                          </tr>
                        </tbody>
                      </Table>
                  </>
                )}

                {/* اطلاعات کاربر */}
                <h5 className="border-bottom pb-2 mt-4 text-primary">
                  اطلاعات کاربر
                </h5>
                <Table
                  striped
                  bordered
                  hover
                  responsive
                  className="align-middle custom-table"
                >
                  <tbody>
                    <tr>
                      <th>نام کامل</th>
                      <td>
                        {selectedPayments.user?.firstname || "-"}{" "}
                        {selectedPayments.user?.lastname || ""}
                      </td>
                    </tr>
                    <tr>
                      <th>نام کاربری</th>
                      <td>{selectedPayments.user?.username || "-"}</td>
                    </tr>
                    <tr>
                      <th>ایمیل</th>
                      <td>{selectedPayments.user?.email || "-"}</td>
                    </tr>
                    <tr>
                      <th>موبایل</th>
                      <td>{selectedPayments.user?.phoneNumber || "-"}</td>
                    </tr>
                    <tr>
                      <th>نقش</th>
                      <td>
                        {selectedPayments.user?.role === "admin"
                          ? "ادمین"
                          : "کاربر عادی"}
                      </td>
                    </tr>
                  </tbody>
                </Table>
              </div>
            </div>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            بستن
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default Payments;
