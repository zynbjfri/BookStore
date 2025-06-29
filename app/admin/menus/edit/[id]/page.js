"use client";
import { externalRegex, internalRegex, titleRegex } from "@/app/utils/regex";
import { useState } from "react";
import { Alert, Form } from "react-bootstrap";

const UpdateMenu = () => {
  const [form, setForm] = useState({
    title: "",
    url: "",
    type: "internal",
    order: 0,
    parent: "",
    isActive: false,
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    // عنوان منو
    if (!form.title.trim()) {
      newErrors.title = "عنوان منو الزامی است.";
    } else if (!titleRegex.test(form.title.trim())) {
      newErrors.title =
        "عنوان باید فقط شامل حروف باشد و بین ۳ تا ۳۰ کاراکتر باشد.";
    }

    // آدرس لینک
    const url = form.url.trim();

    if (!url) {
      newErrors.url = "آدرس لینک الزامی است.";
    } else if (form.type === "external") {
      if (!externalRegex.test(url)) {
        newErrors.url =
          "لینک خارجی باید با http:// یا https:// شروع شود و معتبر باشد.";
      }
    } else {
      // internal یا page
      if (!internalRegex.test(url)) {
        newErrors.url = "لینک داخلی باید با / شروع شود و فاصله نداشته باشد.";
      }
    }

    // نوع لینک
    const validTypes = ["internal", "external", "page"];
    if (!form.type) {
      newErrors.type = "نوع لینک الزامی است.";
    } else if (!validTypes.includes(form.type)) {
      newErrors.type = "نوع لینک معتبر نیست.";
    }

    // ترتیب نمایش (اختیاری ولی اگر وارد شد باید عدد صحیح >= 0 باشد)
    if (form.order !== "" && isNaN(Number(form.order))) {
      newErrors.order = "ترتیب نمایش باید عدد باشد.";
    } else if (Number(form.order) < 0) {
      newErrors.order = "ترتیب نمایش نمی‌تواند منفی باشد.";
    }

    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    const updatedValue = type === "checkbox" ? checked : value;

    setForm((prev) => ({ ...prev, [name]: updatedValue }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);
      return;
    }

    console.log(form);
  };

  return (
    <>
      <h2 className="my-4">افزودن منو جدید</h2>
      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3">
          <Form.Label>عنوان منو</Form.Label>
          <Form.Control
            type="text"
            placeholder="عنوان منو..."
            value={form.title}
            name="title"
            onChange={handleChange}
            isInvalid={!!errors.title}
          />
          <Form.Control.Feedback type="invalid">
            {errors.title}
          </Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>آدرس لینک</Form.Label>
          <Form.Control
            type="text"
            placeholder="مثلاً /contact یا https://..."
            value={form.url}
            name="url"
            onChange={handleChange}
            isInvalid={!!errors.url}
          />
          <Form.Control.Feedback type="invalid">
            {errors.url}
          </Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>نوع لینک</Form.Label>
          <Form.Select
            name="type"
            value={form.type}
            onChange={handleChange}
            isInvalid={!!errors.type}
          >
            <option value="internal">داخلی</option>
            <option value="external">خارجی</option>
            <option value="page">صفحه داینامیک</option>
          </Form.Select>
          <Form.Control.Feedback type="invalid">
            {errors.type}
          </Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>ترتیب نمایش</Form.Label>
          <Form.Control
            type="number"
            placeholder="مثلاً 1 یا 2..."
            value={form.order}
            name="order"
            onChange={handleChange}
            isInvalid={!!errors.order}
          />
          <Form.Control.Feedback type="invalid">
            {errors.order}
          </Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>وضعیت منو</Form.Label>
          <Form.Check
            type="checkbox"
            label="فعال باشد"
            checked={form.isActive}
            name="isActive"
            onChange={handleChange}
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>منوی والد</Form.Label>
          <Form.Control
            type="text"
            placeholder="منوی والد (اختیاری)"
            value={form.parent}
            name="parent"
            onChange={handleChange}
            isInvalid={!!errors.parent}
          />
          <Form.Control.Feedback type="invalid">
            {errors.parent}
          </Form.Control.Feedback>
        </Form.Group>

        <button className="btn-custom-submit" type="submit" disabled={loading}>
          {loading ? "در حال ذخیره..." : "ذخیره"}
        </button>
      </Form>
    </>
  );

};

export default UpdateMenu;
