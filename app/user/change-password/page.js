"use client";
import { useEffect, useState } from "react";
import { Alert, Form, Spinner, Row, Col } from "react-bootstrap";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

const ChangePassword = () => {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [submitLoading, setSubmitLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [errors, setErrors] = useState({});

  const router = useRouter();
  const { data: session, update } = useSession();

  useEffect(() => {
    if (successMessage || errorMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage("");
        setErrorMessage("");
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [successMessage, errorMessage]);

  const handleChangePassword = async () => {
      e.preventDefault();
  };

  return (
    <>
      <h2 className="my-4">تغییر رمز عبور : </h2>
      {errorMessage && <Alert variant="danger">{errorMessage}</Alert>}
      {successMessage && <Alert variant="success">{successMessage}</Alert>}

      <Form onSubmit={handleChangePassword}>
        <Col sm={6} lg={4}>
          <Form.Group className="mb-3">
            <Form.Label>رمز عبور فعلی :</Form.Label>
            <div className="d-flex align-items-center gap-2">
              <Form.Control
                type="password"
                name="currentPassword"
                value={form.currentPassword}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    currentPassword: e.target.value,
                  }))
                }
                isInvalid={!!errors.currentPassword}
              />
            </div>
          </Form.Group>
        </Col>
        <Col sm={6} lg={4}>
          <Form.Group className="mb-3">
            <Form.Label> رمز عبور جدید :</Form.Label>
            <div className="d-flex align-items-center gap-2">
              <Form.Control
                type="password"
                name="newPassword"
                value={form.newPassword}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    newPassword: e.target.value,
                  }))
                }
                isInvalid={!!errors.newPassword}
              />
            </div>
          </Form.Group>
        </Col>
        <Col sm={6} lg={4}>
          <Form.Group className="mb-3">
            <Form.Label>تکرار رمز عبور جدید :</Form.Label>
            <div className="d-flex align-items-center gap-2">
              <Form.Control
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    confirmPassword: e.target.value,
                  }))
                }
                isInvalid={!!errors.confirmPassword}
              />
            </div>
          </Form.Group>
        </Col>
        <button
          className="btn-custom-submit"
          type="submit"
          disabled={submitLoading}
        >
          {submitLoading ? "در حال ذخیره..." : "ذخیره"}
        </button>
      </Form>
    </>
  );
};

export default ChangePassword;
