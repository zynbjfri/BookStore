"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Container, Row, Col, Form, Alert } from "react-bootstrap";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import GeneralError from "@/app/components/ui/GeneralError";
import moment from "moment-jalaali";

moment.loadPersian({ dialect: "persian-modern" });

const TICKET_STATUSES = ["در انتظار پاسخ", "پاسخ داده شده", "بسته شده"];

const EditTicket = () => {
  const router = useRouter();
  const { id } = useParams();

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    userId: "",
    message: "",
    status: "",
    adminReply: "",
  });

  const [users, setUsers] = useState([]);
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch("/api/users");
        if (!res.ok) throw new Error("خطا در دریافت کاربران");
        const data = await res.json();
        setUsers(data);
      } catch (err) {
        setError(err.message);
      }
    };

    const fetchTicket = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/tickets/${id}`);

        if (!res.ok) {
          throw new Error(
            res.status === 404
              ? "تیکت مورد نظر یافت نشد"
              : "خطا در دریافت اطلاعات تیکت"
          );
        }

        const data = await res.json();
        setTicket(data);

        setFormData({
          title: data.title || "",
          userId: data.user?._id || data.user || "",
          message: data.message || "",
          status: data.status || "",
          adminReply: data.adminReply || "",
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
    fetchTicket();
  }, [id]);

  const validateForm = () => {
    const errors = {};

    if (!formData.title.trim()) {
      errors.title = "عنوان تیکت الزامی است";
    }

    if (!formData.userId) {
      errors.userId = "انتخاب کاربر الزامی است";
    }

    if (!formData.message.trim()) {
      errors.message = "متن پیام الزامی است";
    }

    if (!formData.status) {
      errors.status = "وضعیت تیکت الزامی است";
    }

    if (!formData.adminReply.trim()) {
      errors.adminReply = "پاسخ ادمین الزامی است";
    } else if (formData.adminReply.trim().length < 3) {
      errors.adminReply = "پاسخ ادمین باید حداقل ۳ کاراکتر باشد";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setSubmitting(true);
      setError(null);

      const res = await fetch(`/api/tickets/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          user: formData.userId,
          message: formData.message,
          status: formData.status,
          adminReply: formData.adminReply,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "خطا در ذخیره تغییرات");
      }

      setMessage("تغییرات با موفقیت ذخیره شد");
      setTimeout(() => router.push("/admin/tickets"), 1500);
    } catch (err) {
      setError(err.message || "خطا در بروزرسانی تیکت");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container fluid className="max-w-6xl mx-auto p-4">
      <Row>
        <main className="p-4">
        <div className="admin-header">

          <h4 className="mb-4 text-right">ویرایش تیکت</h4>
</div>
          {error && (
            <GeneralError
              error={error}
              onRetry={() => window.location.reload()}
            />
          )}

          {message && (
            <Alert variant="success" onClose={() => setMessage("")} dismissible>
              {message}
            </Alert>
          )}

          {loading ? (
            <LoadingSpinner />
          ) : (
            <Form onSubmit={handleSubmit} className="text-right">
              <Form.Group className="mb-3">
                <Form.Label>عنوان تیکت</Form.Label>
                <Form.Control
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  isInvalid={!!formErrors.title}
                />
                <Form.Control.Feedback type="invalid">
                  {formErrors.title}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>کاربر</Form.Label>
                <Form.Select
                  name="userId"
                  value={formData.userId}
                  onChange={handleChange}
                  isInvalid={!!formErrors.userId}
                >
                  <option value="">انتخاب کاربر...</option>
                  {users.map((user) => (
                    <option key={user._id} value={user._id}>
                      {`${user.firstname} ${user.lastname}`}
                    </option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {formErrors.userId}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>متن پیام</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={4}
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  isInvalid={!!formErrors.message}
                />
                <Form.Control.Feedback type="invalid">
                  {formErrors.message}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>وضعیت</Form.Label>
                <Form.Select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  isInvalid={!!formErrors.status}
                >
                  <option value="">انتخاب وضعیت...</option>
                  {TICKET_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {formErrors.status}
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
                  isInvalid={!!formErrors.adminReply}
                />
                <Form.Control.Feedback type="invalid">
                  {formErrors.adminReply}
                </Form.Control.Feedback>
              </Form.Group>

              <button
                type="submit"
                className="btn-custom-add rounded p-2"
                disabled={submitting}
              >
                {submitting ? "در حال ذخیره..." : "بروزرسانی تیکت"}
              </button>
            </Form>
          )}
        </main>
      </Row>
    </Container>
  );
};

export default EditTicket;
