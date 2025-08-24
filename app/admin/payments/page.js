"use client";
import GeneralError from "@/app/components/ui/GeneralError";
import GeneralLoading from "@/app/components/ui/GeneralLoading";
import { useEffect, useState } from "react";
import { Button, Modal, Table } from "react-bootstrap";
import TablePagination from "@/app/components/ui/TablePagination"; // کامپوننت صفحه‌بندی

const Payments = () => {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState([]);
  const [hasFetchOnce, setHasFetchOnce] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);

  // صفحه‌بندی
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const res = await fetch("/api/payments");
        if (!res.ok) throw new Error("در دریافت اطلاعات مشکلی رخ داد");
        const data = await res.json();
        if (!Array.isArray(data)) throw new Error("داده‌های دریافتی نامعتبر است");
        setPayments(data);
        setError("");
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
        setHasFetchOnce(true);
      }
    };
    fetchPayments();
  }, []);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const handleShowModal = (payment) => {
    setSelectedPayment(payment);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setSelectedPayment(null);
    setShowModal(false);
  };

  // صفحه‌بندی
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentPayments = payments.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(payments.length / itemsPerPage);

  return (
    <>
      <div className="admin-header">
        <h4 >مدیریت پرداخت‌ها</h4>
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <GeneralError error={error} />}
      {loading && !hasFetchOnce ? (
        <GeneralLoading />
      ) : (
        <>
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
                <th>کد پیگیری</th>
                <th>کاربر</th>
                <th>محصول</th>
                <th>مبلغ</th>
                <th>تاریخ</th>
                <th>وضعیت</th>
                <th>روش پرداخت</th>
                <th>-</th>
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
                currentPayments.map((payment, index) => (
                  <tr key={payment._id} className="text-center">
                    <td>{indexOfFirstItem + index + 1}</td>
                    <td>{payment.transactionId}</td>
                    <td>{payment.user?.username || "-"}</td>
                    <td>
                      {payment.type === "wallet"
                        ? "شارژ کیف پول"
                        : payment.product?.name || "-"}
                    </td>
                    <td>{payment.amount?.toLocaleString()} تومان</td>
                    <td>
                      {payment.status === "paid" && payment.paidAt
                        ? new Date(payment.paidAt).toLocaleString("fa-IR")
                        : "-"}
                    </td>
                    <td>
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
                    <td>{payment.method}</td>
                    <td>
                      <button
                        onClick={() => handleShowModal(payment)}
                        className="btn btn-link p-0"
                      >
                        جزئیات
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>

          {/* صفحه‌بندی */}
          <TablePagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </>
      )}

      <Modal show={showModal} onHide={handleCloseModal} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>جزئیات پرداخت</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedPayment ? (
            <>
              <h5 className="border-bottom pb-2 text-primary">اطلاعات پرداخت</h5>
              <Table striped bordered hover responsive>
                <tbody>
                  <tr>
                    <th>کد پیگیری</th>
                    <td>{selectedPayment.transactionId || "-"}</td>
                  </tr>
                  <tr>
                    <th>مبلغ پرداخت شده</th>
                    <td>{selectedPayment.amount?.toLocaleString()} تومان</td>
                  </tr>
                  <tr>
                    <th>نوع پرداخت</th>
                    <td>{selectedPayment.type === "wallet" ? "شارژ کیف پول" : "خرید محصول"}</td>
                  </tr>
                  <tr>
                    <th>وضعیت پرداخت</th>
                    <td
                      className={
                        selectedPayment.status === "paid"
                          ? "text-success fw-bold"
                          : selectedPayment.status === "failed"
                          ? "text-danger fw-bold"
                          : "text-warning fw-bold"
                      }
                    >
                      {selectedPayment.status === "paid"
                        ? "موفق"
                        : selectedPayment.status === "failed"
                        ? "ناموفق"
                        : "در انتظار"}
                    </td>
                  </tr>
                  <tr>
                    <th>تاریخ ثبت</th>
                    <td>{new Date(selectedPayment.createdAt).toLocaleString("fa-IR")}</td>
                  </tr>
                  <tr>
                    <th>زمان پرداخت</th>
                    <td>
                      {selectedPayment.paidAt
                        ? new Date(selectedPayment.paidAt).toLocaleString("fa-IR")
                        : "-"}
                    </td>
                  </tr>
                  <tr>
                    <th>شماره کارت (ماسک‌شده)</th>
                    <td>{selectedPayment.cardNumberMasked || "-"}</td>
                  </tr>
                  <tr>
                    <th>IP</th>
                    <td>{selectedPayment.ipAddress || "-"}</td>
                  </tr>
                  <tr>
                    <th>توضیحات</th>
                    <td>{selectedPayment.description || "-"}</td>
                  </tr>
                  {selectedPayment.gatewayResponse && (
                    <tr>
                      <th>پاسخ درگاه</th>
                      <td>
                        <pre className="text-start bg-light p-2 rounded">
                          {JSON.stringify(selectedPayment.gatewayResponse, null, 2)}
                        </pre>
                      </td>
                    </tr>
                  )}
                  {selectedPayment.errorMessage && (
                    <tr>
                      <th className="text-danger">خطای درگاه</th>
                      <td className="text-danger">{selectedPayment.errorMessage}</td>
                    </tr>
                  )}
                </tbody>
              </Table>

              {selectedPayment.product && (
                <>
                  <h5 className="border-bottom pb-2 mt-4 text-primary">اطلاعات محصول</h5>
                  <div className="text-center mb-3">
                    <img
                      src={selectedPayment.product.imageUrl}
                      alt={selectedPayment.product.name}
                      style={{ maxWidth: "180px", maxHeight: "180px", objectFit: "cover" }}
                      className="rounded shadow-sm mb-2"
                    />
                    <h5>{selectedPayment.product.name}</h5>
                    <a
                      href={`/products/${selectedPayment.product._id}`}
                      target="_blank"
                      className="btn btn-sm btn-outline-primary mt-2"
                    >
                      مشاهده محصول
                    </a>
                  </div>
                  <Table striped bordered hover responsive>
                    <tbody>
                      <tr>
                        <th>قیمت</th>
                        <td>
                          {selectedPayment.product.discountedPrice ? (
                            <>
                              <span className="text-muted text-decoration-line-through me-2">
                                {selectedPayment.product.price?.toLocaleString()} تومان
                              </span>
                              <span className="text-success fw-bold">
                                {selectedPayment.product.discountedPrice?.toLocaleString()} تومان
                              </span>
                            </>
                          ) : (
                            <span className="fw-bold">{selectedPayment.product.price?.toLocaleString()} تومان</span>
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </Table>
                </>
              )}

              <h5 className="border-bottom pb-2 mt-4 text-primary">اطلاعات کاربر</h5>
              <Table striped bordered hover responsive>
                <tbody>
                  <tr>
                    <th>نام کامل</th>
                    <td>{selectedPayment.user?.firstname || "-"} {selectedPayment.user?.lastname || ""}</td>
                  </tr>
                  <tr>
                    <th>نام کاربری</th>
                    <td>{selectedPayment.user?.username || "-"}</td>
                  </tr>
                  <tr>
                    <th>ایمیل</th>
                    <td>{selectedPayment.user?.email || "-"}</td>
                  </tr>
                  <tr>
                    <th>موبایل</th>
                    <td>{selectedPayment.user?.phoneNumber || "-"}</td>
                  </tr>
                  <tr>
                    <th>نقش</th>
                    <td>{selectedPayment.user?.role === "admin" ? "ادمین" : "کاربر عادی"}</td>
                  </tr>
                </tbody>
              </Table>
            </>
          ) : (
            <p>اطلاعاتی برای نمایش وجود ندارد.</p>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>بستن</Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default Payments;
