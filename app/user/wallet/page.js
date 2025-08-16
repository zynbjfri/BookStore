"use client";
import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Form,
  Modal,
  Card,
  Alert,
  Spinner,
} from "react-bootstrap";
import { AiOutlinePlus } from "react-icons/ai";
import axios from "axios";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";

const Wallet = () => {
  const [showModal, setShowModal] = useState(false);
  const [amount, setAmount] = useState(""); // مبلغ به ریال
  const [wallet, setWallet] = useState({ balance: 0, transactions: [] });
  const [isLoading, setIsLoading] = useState(false); // برای لودینگ دکمه پرداخت
  const [fetchLoading, setFetchLoading] = useState(true); // برای لودینگ اولیه فچ
  const [error, setError] = useState(null);

  const fetchWallet = async () => {
    try {
      setFetchLoading(true); // شروع لودینگ
      const res = await axios.get(`/api/wallet`);
      setWallet(res.data);
      setFetchLoading(false); // اتمام لودینگ
    } catch (err) {
      console.error("Error fetching wallet:", err);
      setError("خطا در بارگذاری اطلاعات کیف پول");
      setFetchLoading(false); // اتمام لودینگ حتی در صورت خطا
    }
  };

  const transactions = wallet.transactions || [];
  const walletBalance = wallet.balance || 0;

  useEffect(() => {
    fetchWallet();
  }, []);

  const handleCharge = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await axios.post("/api/wallet/charge", {
        amount: Number(amount), // ارسال مبلغ به صورت ریالی
      });
      window.location.href = res.data.url;
    } catch (err) {
      console.error("Error in charge:", err);
      setError("خطا در اتصال به درگاه پرداخت. لطفاً دوباره امتحان کنید.");
      setIsLoading(false);
    }
  };

  // محاسبه معادل تومان برای نمایش
  const displayAmountInToman = amount
    ? (Number(amount) / 10).toLocaleString("fa-IR")
    : "0";

  if (fetchLoading) {
    return (
      <>
        <div className="d-flex justify-content-between align-items-center my-4">
          <h4>کیف پول من :</h4>
        </div>
        <LoadingSpinner />
      </>
    );
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center my-4">
        <h4>کیف پول من :</h4>
      </div>

      <Card className="mb-4 shadow-card border-0">
        <Card.Body className="d-flex flex-column flex-sm-row align-items-center justify-content-between">
          <div>
            <h6>موجودی کیف پول :</h6>
            <h4 className="text-success">
              {walletBalance.toLocaleString("fa-IR")} تومان
            </h4>
          </div>
          <button
            className="btn-custom-add mt-3 mt-sm-0 d-flex align-items-center gap-2"
            onClick={() => setShowModal(true)}
          >
            <AiOutlinePlus size={20} />
            افزایش موجودی
          </button>
        </Card.Body>
      </Card>

      {error && (
        <Alert variant="danger" onClose={() => setError(null)} dismissible>
          {error}
        </Alert>
      )}

      <h5 className="mb-3">تاریخچه تراکنش‌ها</h5>
      <Table striped bordered hover responsive className="align-middle">
        <thead className="text-center">
          <tr>
            <th>شناسه</th>
            <th>تاریخ</th>
            <th>مبلغ</th>
            <th>نوع تراکنش</th>
            <th>وضعیت</th>
            <th>کد پیگیری</th>
          </tr>
        </thead>
        <tbody>
          {transactions.length === 0 ? (
            <tr>
              <td colSpan="6" className="text-center text-muted py-4">
                هیچ تاریخچه‌ای وجود ندارد.
              </td>
            </tr>
          ) : (
            transactions.map((transaction, index) => {
              const statusMap = {
                success: { text: "موفق", className: "bg-success" },
                failed: { text: "ناموفق", className: "bg-danger" },
                pending: {
                  text: "در انتظار",
                  className: "bg-warning text-dark",
                },
              };

              const typeMap = {
                charge: "شارژ کیف پول",
                walletPayment: "پرداخت از کیف پول",
                payment: "پرداخت مستقیم",
              };

              const statusInfo = statusMap[transaction.status] || {
                text: transaction.status,
                className: "bg-secondary",
              };

              const typeText = typeMap[transaction.type] || transaction.type;

              return (
                <tr key={transaction._id} className="text-center">
                  <td>{index + 1}</td>
                  <td>
                    {new Date(transaction.createdAt).toLocaleString("fa-IR", {
                      year: "numeric",
                      month: "2-digit",
                      day: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </td>
                  <td
                    className={
                      transaction.amount > 0 ? "text-success" : "text-danger"
                    }
                  >
                    {(transaction.amount / 10).toLocaleString("fa-IR")} تومان
                  </td>
                  <td>{typeText}</td>
                  <td>
                    <span className={`badge ${statusInfo.className}`}>
                      {statusInfo.text}
                    </span>
                  </td>
                  <td>{transaction.trackingCode}</td>
                </tr>
              );
            })
          )}
        </tbody>
      </Table>

      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>افزایش موجودی</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group>
              <Form.Label>مبلغ (ریال)</Form.Label>
              <Form.Control
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="مثلاً 500000"
                disabled={isLoading}
              />
              <Form.Text className="text-muted">
                {amount
                  ? `معادل: ${displayAmountInToman} تومان`
                  : "لطفاً مبلغ را به ریال وارد کنید"}
              </Form.Text>
            </Form.Group>
            {error && (
              <Alert variant="danger" className="mt-3">
                {error}
              </Alert>
            )}
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="success"
            onClick={handleCharge}
            disabled={isLoading || !amount || amount <= 0}
          >
            {isLoading ? "در حال اتصال..." : "پرداخت"}
          </Button>
          <Button
            variant="secondary"
            onClick={() => setShowModal(false)}
            disabled={isLoading}
          >
            بستن
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default Wallet;