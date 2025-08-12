"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Container, Row, Alert, Form, Button } from "react-bootstrap";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";

const AddTicket = () => {
  const router = useRouter();

  const [formData, setFormData] = useState({
    title: "",
    user: "",
    message: "",
    status: "",
    adminReply: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetch("/api/users")
      .then((res) => res.json())
      .then((data) => setUsers(data))
      .catch((err) => console.error("خطا در دریافت کاربران:", err))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setFeedback({ type: "", message: "" });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = "عنوان الزامی است.";
    if (!formData.user.trim()) newErrors.user = "نام کاربر الزامی است.";
    if (!formData.message.trim())
      newErrors.message = "متن پیام نباید خالی باشد.";
    if (!formData.status.trim()) newErrors.status = "وضعیت الزامی است.";
    if (formData.adminReply.trim() && formData.status !== "بسته شده") {
      formData.status = "پاسخ داده شده";
    }
    if (!formData.adminReply.trim() || formData.adminReply.trim().length < 3) {
      newErrors.adminReply = "پاسخ ادمین باید حداقل ۳ کاراکتر باشد.";
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", message: "" });
    setIsSubmitting(true);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.status === 400) {
        const result = await res.json();
        setErrors(result.errors || {});
        setIsSubmitting(false);
        return;
      }

      if (!res.ok) {
        throw new Error("خطا در ارسال اطلاعات");
      }

      setFeedback({ type: "success", message: "تیکت با موفقیت ثبت شد." });
      setFormData({
        title: "",
        user: "",
        message: "",
        status: "",
        adminReply: "",
      });

      setTimeout(() => router.push("/admin/tickets"), 1500);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "خطای ناشناخته در ثبت تیکت",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <Container fluid className="max-w-6xl mx-auto p-4">
      <Row>
        <main className="p-4">
          <div className="admin-header">
            <h4 className="mb-4 text-right">افزودن تیکت جدید</h4>
          </div>
          {feedback.message && (
            <Alert variant={feedback.type === "error" ? "danger" : "success"}>
              {feedback.message}
            </Alert>
          )}

          <Form dir="rtl" onSubmit={handleSubmit}>
            <Form.Group className="mb-3 text-right">
              <Form.Label>عنوان</Form.Label>
              <Form.Control
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                isInvalid={!!errors.title}
              />
              <Form.Control.Feedback type="invalid">
                {errors.title}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3 text-right">
              <Form.Label>کاربر</Form.Label>
              <Form.Select
                name="user"
                value={formData.user}
                onChange={handleChange}
                isInvalid={!!errors.user}
              >
                <option value="">انتخاب کاربر...</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {`${u.firstname} ${u.lastname}`}
                  </option>
                ))}
              </Form.Select>
              <Form.Control.Feedback type="invalid">
                {errors.user}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3 text-right">
              <Form.Label>متن پیام</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="message"
                value={formData.message}
                onChange={handleChange}
                isInvalid={!!errors.message}
              />
              <Form.Control.Feedback type="invalid">
                {errors.message}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>وضعیت</Form.Label>
              <Form.Select
                name="status"
                value={formData.status}
                onChange={handleChange}
                isInvalid={!!errors.status}
              >
                <option value="">انتخاب کنید...</option>
                <option value="پاسخ داده شده">پاسخ داده شده</option>
                <option value="بسته شده">بسته شده</option>
              </Form.Select>
              <Form.Control.Feedback type="invalid">
                {errors.status}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>پاسخ ادمین</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                name="adminReply"
                value={formData.adminReply}
                onChange={handleChange}
                isInvalid={!!errors.adminReply}
              />
              <Form.Control.Feedback type="invalid">
                {errors.adminReply}
              </Form.Control.Feedback>
            </Form.Group>

            <div className="text-end">
              <button
                type="submit"
                className="btn-custom-add rounded p-2 mt-3"
                disabled={isSubmitting}
              >
                {isSubmitting ? "در حال ارسال..." : "ارسال تیکت"}
              </button>
            </div>
          </Form>
        </main>
      </Row>
    </Container>
  );
};

export default AddTicket;
