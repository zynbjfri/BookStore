import { useState, useEffect, useRef } from "react";
import { Modal, Button, Form, Alert, Spinner } from "react-bootstrap";
import { emailRegex, nameRegex, phoneNumberRegex } from "@/app/utils/regex";


const EditModal = ({ show, onHide, field, value, onSave }) => {
  const [inputValue, setInputValue] = useState(value || "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  // هر بار که مودال باز می‌شود مقدار ورودی و خطا رو ریست کن و فوکوس بزن روی input
  useEffect(() => {
    if (show) {
      setInputValue(value || "");
      setError("");
      setLoading(false);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [show, value]);

  const getLabel = (field) => {
    switch (field) {
      case "email":
        return "ایمیل";
      case "phoneNumber":
        return "شماره موبایل";
      case "firstname":
        return "نام";
      case "lastname":
        return "نام خانوادگی";
      default:
        return field;
    }
  };
  // ساده‌ترین اعتبارسنجی مثلا خالی نبودن
  const validate = () => {
    if (!inputValue.trim()) {
      setError(`فیلد ${getLabel(field)} نمی‌تواند خالی باشد.`);
      return false;
    }
    if (field === "firstname" && !nameRegex.test(inputValue.trim())) {
      setError("نام وارد شده معتبر نیست.");
      return false;
    }

    if (field === "lastname" && !nameRegex.test(inputValue.trim())) {
      setError("نام خانوادگی وارد شده معتبر نیست.");
      return false;
    }

    if (field === "email" && !emailRegex.test(inputValue.trim())) {
      setError("ایمیل وارد شده معتبر نیست.");
      return false;
    }

    if (field === "phoneNumber" && !phoneNumberRegex.test(inputValue.trim())) {
      setError("شماره موبایل وارد شده معتبر نیست.");
      return false;
    }

    setError("");
    return true;
  };
  const handleSave = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      // اطلاع به والد که مقدار جدید ذخیره شود
      await onSave(field, inputValue);
      onHide(); // بستن مودال بعد از ذخیره موفق
    } catch (e) {
      setError(e.message || "خطایی رخ داد");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>ویرایش {field}</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Form.Group>
          <Form.Label>{field}</Form.Label>
          <Form.Control
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            ref={inputRef}
            autoComplete="off"
            disabled={loading}
          />
        </Form.Group>
        {error && (
          <Alert variant="danger" className="mt-2">
            {error}
          </Alert>
        )}
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={onHide} disabled={loading}>
          انصراف
        </Button>
        <Button variant="primary" onClick={handleSave} disabled={loading}>
          {loading ? <Spinner size="sm" animation="border" /> : "ذخیره"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default EditModal;
