"use client";
import OtpModal from "@/app/components/common/OtpModal";
import EditModal from "@/app/components/common/EditModal";
import { useEffect, useState } from "react";
import { Alert, Form, Spinner, Row, Col } from "react-bootstrap";
import { AiOutlineEdit } from "react-icons/ai";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import GeneralLoading from "@/app/components/ui/GeneralLoading";

const initialFormState = {
  email: "",
  username: "",
  firstname: "",
  lastname: "",
  phoneNumber: "",
};

const Profile = () => {
  const [form, setForm] = useState(initialFormState);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [errors, setErrors] = useState({});

  // برای EditModal
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentField, setCurrentField] = useState("");
  const [currentValue, setCurrentValue] = useState("");

  // برای OtpModal
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpField, setOtpField] = useState("");
  const [otpIdentifier, setOtpIdentifier] = useState(""); // آدرس یا شماره‌ای که OTP می‌ره بهش

  const router = useRouter();
  const { data: session, update } = useSession();

  // خوندن اطلاعات فعلی
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/userPanel/profile", {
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
  useEffect(() => {
    if (successMessage || errorMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage("");
        setErrorMessage("");
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [successMessage, errorMessage]);
  const handleEditClick = (field) => {
    setCurrentField(field);
    setCurrentValue(form[field]);
    setShowEditModal(true);
  };

  const handleSaveField = async (field, value) => {
    const trimmedValue = value.trim();
    if (form[field] === trimmedValue) {
      setErrorMessage("مقداری جدید وارد نشده است.");
      return;
    }
    // برای ایمیل و شماره موبایل ابتدا ارسال OTP انجام شود
    if (field === "email" || field === "phoneNumber") {
      try {
        const res = await fetch("/api/auth/send-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            identifier: trimmedValue,
            field: field,
            type: "editProfile",
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.message || "خطا در ارسال کد تأیید");
        }
        setShowEditModal(false);
        setOtpField(field);
        setOtpIdentifier(trimmedValue);
        setShowOtpModal(true);
      } catch (err) {
        throw new Error(err.message || "خطایی در ارسال کد تأیید رخ داد");
      }
      return;
    }

    // برای فیلدهای نام و نام خانوادگی)
    if (field === "firstname" || field === "lastname") {
      try {
        const res = await fetch("/api/userPanel/profile", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ field, value: trimmedValue }),
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data?.message || "خطا در ذخیره اطلاعات");
        }

        setForm((prev) => ({ ...prev, [field]: trimmedValue }));
        setShowEditModal(false);
        setSuccessMessage("اطلاعات با موفقیت ذخیره شد.");
        await update({
          user: {
            ...session?.user,
            [field]: trimmedValue,
          },
        });
        router.refresh();
      } catch (err) {
        setErrorMessage(err.message || "خطای ناشناخته در ذخیره اطلاعات");
      }
      return;
    }

    setErrorMessage("امکان ویرایش این فیلد وجود ندارد.");
  };

  const handleSaveVerifiedField = async () => {
    try {
      const res = await fetch("/api/userPanel/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ field: otpField, value: otpIdentifier }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "خطا در ذخیره اطلاعات");

      setForm((prev) => ({ ...prev, [otpField]: otpIdentifier }));
      setSuccessMessage(
        `${
          otpField === "email" ? "ایمیل" : "شماره موبایل"
        } با موفقیت تأیید و ذخیره شد.`
      );
      //  بروزرسانی session در سمت کلاینت:
      await update({
        user: {
          ...session?.user,
          [otpField]: otpIdentifier,
        },
      });
      router.refresh();
    } catch (err) {
      setErrorMessage(err.message || "خطا در ذخیره فیلد تأیید شده");
    }
  };

  if (fetchLoading) {
    return (
      <>
        <h4 className="my-4">اطلاعات حساب کاربری : </h4>
        <GeneralLoading />
      </>
    );
  }

  return (
    <section className="user-section">
      <h4 className="my-4">اطلاعات حساب کاربری : </h4>
      {errorMessage && <Alert variant="danger">{errorMessage}</Alert>}
      {successMessage && <Alert variant="success">{successMessage}</Alert>}

      <Form>
        <Row>
          <Col sm={6}>
            <Form.Group className="mb-3">
              <Form.Label>نام :</Form.Label>
              <div className="d-flex align-items-center gap-2">
                <Form.Control
                  type="text"
                  name="firstname"
                  value={form.firstname}
                  isInvalid={!!errors.firstname}
                  disabled={true}
                />
                <button
                  className="btn-custom-edit"
                  type="button"
                  onClick={() => handleEditClick("firstname")}
                >
                  <AiOutlineEdit />
                </button>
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
                  isInvalid={!!errors.lastname}
                  disabled={true}
                />
                <button
                  className="btn-custom-edit"
                  onClick={() => handleEditClick("lastname")}
                  type="button"
                >
                  <AiOutlineEdit />
                </button>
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
                  isInvalid={!!errors.email}
                  disabled={true}
                />
                <button
                  className="btn-custom-edit"
                  onClick={() => handleEditClick("email")}
                  type="button"
                >
                  <AiOutlineEdit />
                </button>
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
                  isInvalid={!!errors.phoneNumber}
                  disabled={true}
                />
                <button
                  className="btn-custom-edit"
                  onClick={() => handleEditClick("phoneNumber")}
                  type="button"
                >
                  <AiOutlineEdit />
                </button>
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
                  isInvalid={!!errors.username}
                  disabled={true}
                />
              </div>
            </Form.Group>
          </Col>
        </Row>
      </Form>

      <EditModal
        show={showEditModal}
        onHide={() => setShowEditModal(false)}
        field={currentField}
        value={currentValue}
        onSave={handleSaveField}
      />

      <OtpModal
        show={showOtpModal}
        onHide={() => setShowOtpModal(false)}
        identifier={otpIdentifier}
        field={otpField}
        onSuccess={handleSaveVerifiedField}
      />
    </section>
  );
};

export default Profile;
