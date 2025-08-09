"use client";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import React, { useState } from "react";
import { Badge, Button, Form, ListGroup, Modal } from "react-bootstrap";
import { AiOutlinePlus } from "react-icons/ai";
import moment from "moment-jalaali";


const initialFormState = {
  title: "",
  text: "",
};



const Ticket = () => {
  const [form, setForm] = useState(initialFormState);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [errors, setErrors] = useState({});

  const [tickets, setTickets] = useState();
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target]: "" }));
  };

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
          {tickets.map((ticket) => (
            <ListGroup.Item key={ticket._id} action>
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
                آخرین به‌روزرسانی: {moment(ticket.updatedAt).format("jYYYY/jMM/jDD HH:mm")}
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
                placeholder="عنوان تیکت را وارد کنید"
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="ticketMessage">
              <Form.Label>متن پیام</Form.Label>
              <Form.Control
                onChange={handleChange}
                as="textarea"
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
