import { Modal, Button, Form, Alert } from "react-bootstrap";
import { useState } from "react";

const OtpModal = ({ show, onHide, identifier, field, onSuccess }) => {
  const [otpCode, setOtpCode] = useState("");
  const [error, setError] = useState("");

  const handleVerify = async () => {
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, otpCode, type:"editProfile", field }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "خطا در تأیید کد");

      onSuccess(otpCode);
      setOtpCode("");
      onHide();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>
          تأیید {field === "email" ? "ایمیل" : "شماره موبایل"}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        <p>کدی که به {identifier} ارسال شده را وارد کنید:</p>
        <Form.Control
          type="text"
          value={otpCode}
          onChange={(e) => setOtpCode(e.target.value)}
        />
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          لغو
        </Button>
        <Button variant="primary" onClick={handleVerify}>
          تأیید
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default OtpModal;
