"use client";
import React, { useState } from "react";
import { Table, Button, Form, Modal, Card } from "react-bootstrap";
import { AiOutlinePlus } from "react-icons/ai";

const Wallet = () => {
  const [showModal, setShowModal] = useState(false);
  const [amount, setAmount] = useState("");
  const [transactions, setTransactions] = useState([
    {
      id: 1,
      date: "1402/12/20",
      amount: 150000,
      type: "واریز",
      status: "موفق",
      trackingCode: "TRX-001",
    },
    {
      id: 2,
      date: "1402/12/18",
      amount: -80000,
      type: "خرید سفارش #23",
      status: "موفق",
      trackingCode: "TRX-002",
    },
    {
      id: 3,
      date: "1402/12/15",
      amount: -50000,
      type: "برداشت",
      status: "ناموفق",
      trackingCode: "TRX-003",
    },
  ]);

  const handleCharge = () => {
    console.log("شارژ مبلغ:", amount);
    setShowModal(false);
  };

  const walletBalance = transactions.reduce((sum, t) => sum + t.amount, 0);

  return (
    <>
      <div className="d-flex justify-content-between align-items-center m-3">
        <h4 className="my-4">کیف پول من</h4>
      </div>

      {/* کارت کیف پول */}
      <Card className="mb-4 shadow-card border-0">
        <Card.Body className="d-flex flex-column flex-sm-row align-items-center justify-content-between">
          <div>
            <h6>موجودی کیف پول :</h6>
            <h4 className="text-success">
              {walletBalance.toLocaleString()} تومان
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

      {/* جدول تراکنش‌ها */}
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
            transactions.map((transaction, index) => (
              <tr key={transaction.id} className="text-center">
                <td>{index + 1}</td>
                <td>{transaction.date}</td>
                <td
                  className={
                    transaction.amount > 0 ? "text-success" : "text-danger"
                  }
                >
                  {transaction.amount.toLocaleString()} تومان
                </td>
                <td>{transaction.type}</td>
                <td>{transaction.status}</td>
                <td>{transaction.trackingCode}</td>
              </tr>
            ))
          )}
        </tbody>
      </Table>

      {/* مودال شارژ کیف پول */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>افزایش موجودی</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group>
              <Form.Label>مبلغ (تومان)</Form.Label>
              <Form.Control
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="مثلاً 50000"
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="success" onClick={handleCharge}>
            پرداخت
          </Button>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            بستن
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default Wallet;
