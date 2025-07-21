"use client";
import { externalRegex, internalRegex, titleRegex } from "@/app/utils/regex";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Alert, Form, Spinner, Button, Row, Col } from "react-bootstrap";
import {
  AiOutlineDelete,
  AiOutlineEdit,
  AiOutlinePaperClip,
} from "react-icons/ai";

const initialFormState = {
  email: "",
  username: "",
  firstname: "",
  lastname: "",
  password: "",
  phoneNumber: "",
};

const Profile = () => {
  const { id } = useParams();
  const router = useRouter();

  const [form, setForm] = useState(initialFormState);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`/api/userPanel/profile`, {
          method: "GET",
          credentials: "include",
        });
        if (!res.ok) setErrorMessage("خطا در دریافت اطلاعات");
        const userData = await res.json();

        setForm(userData);
      } catch (err) {
        console.error(err);
        setErrorMessage("مشکل در دریافت اطلاعات. لطفاً دوباره تلاش کنید.");
      } finally {
        setFetchLoading(false);
      }
    };

    fetchData();
  }, []);

  const validateForm = () => {
    const newErrors = {};
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitLoading(true);
    try {
      const res = await fetch(`/api/menus/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          order: Number(form.order),
          parent: form.parent || null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "خطای ویرایش منو");
      }

      setSuccessMessage("منو با موفقیت ویرایش شد.");
      setTimeout(() => router.push("/admin/menus"), 1500);
    } catch (err) {
      console.error(err);
      setErrorMessage(err.message);
    } finally {
      setSubmitLoading(false);
    }
  };

  if (fetchLoading)
    return (
      <div className="text-center py-5">
        <Spinner animation="border" />
      </div>
    );

  return (
    <>
      <div className="d-flex justify-content-between align-items-center">
        <h2 className="my-4">اطلاعات حساب کاربری : </h2>
      </div>
      {errorMessage && <Alert variant="danger">{errorMessage}</Alert>}
      {successMessage && <Alert variant="success">{successMessage}</Alert>}

      <Form onSubmit={handleSubmit}>
        <Row>
          <Col sm={6}>
            <Form.Group className="mb-3">
              <Form.Label>نام :</Form.Label>
              <div className="d-flex align-items-center gap-2">
                <Form.Control
                  type="text"
                  name="firstname"
                  value={form.firstname}
                  onChange={handleChange}
                  isInvalid={!!errors.firstname}
                  disabled={true}
                />
                <Link href={`/admin/products/edit/`}>
                  <button className="btn-custom-edit">
                    <AiOutlineEdit />
                  </button>
                </Link>
              </div>
            </Form.Group>
          </Col>
          <Col sm={6}>
            <Form.Group className="mb-3">
              <Form.Label>نام خانوادگی :</Form.Label>
              <div className="d-flex align-items-center gap-2">
                <Form.Control
                  type="text"
                  name="lastname"
                  value={form.lastname}
                  onChange={handleChange}
                  isInvalid={!!errors.lastname}
                  disabled={true}
                />
                <Link href={`/admin/products/edit/`}>
                  <button className="btn-custom-edit">
                    <AiOutlineEdit />
                  </button>
                </Link>
              </div>
            </Form.Group>
          </Col>
          <Col sm={6}>
            <Form.Group className="mb-3">
              <Form.Label>ایمیل :</Form.Label>
              <div className="d-flex align-items-center gap-2">
                <Form.Control
                  type="text"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  isInvalid={!!errors.email}
                  disabled={true}
                />
                <Link href={`/admin/products/edit/`}>
                  <button className="btn-custom-edit">
                    <AiOutlineEdit />
                  </button>
                </Link>
              </div>
            </Form.Group>
          </Col>
          <Col sm={6}>
            <Form.Group className="mb-3">
              <Form.Label>نام کاربری :</Form.Label>
              <div className="d-flex align-items-center gap-2">
                <Form.Control
                  type="text"
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  isInvalid={!!errors.username}
                  disabled={true}
                />
                <Link href={`/admin/products/edit/`}>
                  <button className="btn-custom-edit">
                    <AiOutlineEdit />
                  </button>
                </Link>
              </div>
            </Form.Group>
          </Col>
          <Col sm={6}>
            <Form.Group className="mb-3">
              <Form.Label>شماره موبایل :</Form.Label>
              <div className="d-flex align-items-center gap-2">
                <Form.Control
                  type="number"
                  name="phoneNumber"
                  value={form.phoneNumber}
                  onChange={handleChange}
                  isInvalid={!!errors.phoneNumber}
                  disabled={true}
                />
                <Link href={`/admin/products/edit/`}>
                  <button className="btn-custom-edit">
                    <AiOutlineEdit />
                  </button>
                </Link>
              </div>
            </Form.Group>
          </Col>
          <Col sm={6}>
            <Form.Group className="mb-3">
              <Form.Label>رمز عبور :</Form.Label>
              <div className="d-flex align-items-center gap-2">
                <Form.Control
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  isInvalid={!!errors.password}
                  disabled={true}
                />
                <Link href={`/admin/products/edit/`}>
                  <button className="btn-custom-edit">
                    <AiOutlineEdit />
                  </button>
                </Link>
              </div>
            </Form.Group>
          </Col>
        </Row>
      </Form>

      
    </>
  );
};

export default Profile;
