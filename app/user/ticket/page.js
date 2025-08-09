"use client";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import React, { useEffect, useState } from "react";
import { Badge, Button, Form, ListGroup, Modal } from "react-bootstrap";
import { AiOutlinePlus } from "react-icons/ai";
import moment from "moment-jalaali";
import GeneralError from "@/app/components/ui/GeneralError";

const initialFormState = {
  title: "",
  text: "",
};

const Ticket = () => {
  const [form, setForm] = useState(initialFormState);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [errors, setErrors] = useState({});

  const [tickets, setTickets] = useState([]);
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
  };

  useEffect( () => {
    const fetchTicket = async () => {
      try {
        const res = await fetch("/api/userPanel/ticket", {
          method: "GET",
          credentials: "include",
        });

        if (!res.ok) setErrorMessage("خطا در دریافت اطلاعات");
        const ticketsData = await res.json();
        setTickets(ticketsData);
      } catch (err) {
        console.error(err);
        setErrorMessage("مشکل در دریافت اطلاعات. لطفاً دوباره تلاش کنید.");
      } finally {
        setFetchLoading(false);
      }
    };
    fetchTicket();
  }, []);

  return (
    <>
      <div className="d-flex justify-content-between align-items-center m-3">
        <h4 className="my-4">تیکت‌های من</h4>

        <button
          className="btn-custom-add"
          onClick={() => setShowNewTicketModal(true)}
        >
          <AiOutlinePlus />
          ایجاد تیکت جدید
        </button>
      </div>
      {successMessage && (
        <div className="alert alert-success">{successMessage}</div>
      )}
      {errorMessage && <GeneralError error={errorMessage} />}
      {fetchLoading ? (
        <LoadingSpinner />
      ) : (
        <ListGroup>
          {tickets.map((ticket,index) => (
            <ListGroup.Item key={index} action>
              <div className="d-flex justify-content-between align-items-center">
                <div>{ticket.title}</div>
                <Badge
                  bg={
                    ticket.status === "در انتظار پاسخ"
                      ? "warning"
                      : ticket.status === "پاسخ داده شده"
                      ? "success"
                      : "secondary"
                  }
                >
                  {ticket.status}
                </Badge>
              </div>
              <small className="text-muted">
                آخرین به‌روزرسانی:{" "}
                {moment(ticket.updatedAt).format("jYYYY/jMM/jDD HH:mm")}
              </small>
            </ListGroup.Item>
          ))}
        </ListGroup>
      )}
      <Modal
        show={showNewTicketModal}
        onHide={() => setShowNewTicketModal(false)}
        dir="rtl"
      >
        <Modal.Header closeButton>
          <Modal.Title>ایجاد تیکت جدید</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3" controlId="ticketTitle">
              <Form.Label>عنوان</Form.Label>
              <Form.Control
                onChange={handleChange}
                type="text"
                name="title"
                placeholder="عنوان تیکت را وارد کنید"
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="ticketMessage">
              <Form.Label>متن پیام</Form.Label>
              <Form.Control
                onChange={handleChange}
                as="textarea"
                name="text"
                rows={4}
                placeholder="پیام خود را بنویسید"
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="success">ارسال</Button>
          <Button variant="secondary">لغو</Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default Ticket;
