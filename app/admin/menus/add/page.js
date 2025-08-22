"use client";
import { externalRegex, internalRegex, titleRegex } from "@/app/utils/regex";
import { slugify } from "@/app/utils/slugify";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Alert, Form } from "react-bootstrap";
import * as FaIcons from "react-icons/fa";

const initialFormState = {
  title: "",
  url: "",
  type: "internal",
  order: 0,
  parent: "",
  isActive: false,
  icon: "",
};

const AddMenu = () => {
  const [form, setForm] = useState(initialFormState);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [parentMenuOptions, setParentMenuOptions] = useState([]);
  const [slugPreview, setSlugPreview] = useState("");

  const router = useRouter();

  const [errors, setErrors] = useState({});

  useEffect(() => {
    setFetchLoading(true);
    const fetchMenu = async () => {
      try {
        const res = await fetch("/api/menus");
        const data = await res.json();
        setParentMenuOptions(data.sort((a, b) => a.order - b.order));
      } catch (err) {
        console.error("خطا در گرفتن منوها", err);
      } finally {
        setFetchLoading(false);
      }
    };
    fetchMenu();
  }, []);
  // اضافه کردن useEffect بعد از useStateها
  useEffect(() => {
    if (form.type === "internal") {
      const newSlug = slugify(form.title);
      setSlugPreview(newSlug);
      setForm((prev) => ({ ...prev, url: `/${newSlug}` }));
    }
  }, [form.title, form.type]);

  const validateForm = () => {
    const newErrors = {};

    if (!form.title.trim()) {
      newErrors.title = "عنوان منو الزامی است.";
    } else if (!titleRegex.test(form.title.trim())) {
      newErrors.title =
        "عنوان باید فقط شامل حروف باشد و بین ۳ تا ۳۰ کاراکتر باشد.";
    }

    const url = form.url.trim();

    if (!url) newErrors.url = "آدرس لینک الزامی است.";
    else if (form.type === "external") {
      if (!externalRegex.test(url))
        newErrors.url = "لینک خارجی باید معتبر باشد";
    } else {
      if (!internalRegex.test(url))
        newErrors.url = "لینک داخلی باید با / شروع شود و فاصله نداشته باشد.";
    }

    const validTypes = ["internal", "external", "page"];
    if (!form.type) {
      newErrors.type = "نوع لینک الزامی است.";
    } else if (!validTypes.includes(form.type)) {
      newErrors.type = "نوع لینک معتبر نیست.";
    }

    if (form.order !== "" && isNaN(Number(form.order))) {
      newErrors.order = "ترتیب نمایش باید عدد باشد.";
    } else if (Number(form.order) < 0) {
      newErrors.order = "ترتیب نمایش نمی‌تواند منفی باشد.";
    }

    // اعتبارسنجی آیکون: اگر خواستی می‌تونی چک کنی که نام آیکون معتبره یا نه
    if (form.icon && !FaIcons[form.icon]) {
      newErrors.icon = "آیکون وارد شده نامعتبر است.";
    }

    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const updatedValue = type === "checkbox" ? checked : value;
    if (name === "title") setSlugPreview(slugify(value));

    setForm((prev) => ({ ...prev, [name]: updatedValue }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLoading) return;
    setSubmitLoading(true);
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setSubmitLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/menus/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json(); // ⚡ اضافه کردن این خط

      if (res.ok) {
        setSuccessMessage(`منو ${data.title} با موفقیت اضافه شد`);
        setForm(initialFormState);
        setTimeout(() => {
          router.push("/admin/menus");
        }, 1000);
      } else {
        setErrorMessage(data.message || "خطای ناشناخته");
      }
    } catch (err) {
      console.error("خطا در ارسال فرم", err);
      setErrorMessage("خطا در ارسال فرم");
    } finally {
      setSubmitLoading(false);
    }
  };

  // بررسی آیکون برای پیش‌نمایش
  const IconComponent =
    form.icon && FaIcons[form.icon] ? FaIcons[form.icon] : null;

  return (
    <>
      <h2 className="my-4">افزودن منو جدید</h2>
      {errorMessage && <Alert variant="danger">{errorMessage}</Alert>}
      {successMessage && <Alert variant="success">{successMessage}</Alert>}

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
            disabled={submitLoading}
          />
          {slugPreview && (
            <Form.Text className="text-muted">
              پیش‌نمایش URL: /{slugPreview}
            </Form.Text>
          )}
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
            disabled={submitLoading || form.type === "internal"}
            readOnly={form.type === "internal"} // ⚡ فقط وقتی internal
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
            disabled={submitLoading}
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
            disabled={submitLoading}
          />
          <Form.Control.Feedback type="invalid">
            {errors.order}
          </Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>آیکون</Form.Label>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Form.Control
              type="text"
              placeholder="مثلاً FaHome"
              value={form.icon}
              name="icon"
              onChange={handleChange}
              isInvalid={!!errors.icon}
              disabled={submitLoading}
            />
            {IconComponent && <IconComponent size={24} color="#007bff" />}
          </div>
          <Form.Control.Feedback type="invalid">
            {errors.icon}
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
            disabled={submitLoading}
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>منوی والد</Form.Label>
          <Form.Select
            name="parent"
            value={form.parent}
            onChange={handleChange}
            disabled={fetchLoading || parentMenuOptions.length === 0}
          >
            <option value="">ندارد (منوی اصلی)</option>
            {fetchLoading ? (
              <option disabled>در حال بارگذاری منوها...</option>
            ) : (
              parentMenuOptions.map((menu) => (
                <option key={menu._id} value={menu._id}>
                  {menu.title}
                </option>
              ))
            )}
          </Form.Select>
          <Form.Control.Feedback type="invalid">
            {errors.parent}
          </Form.Control.Feedback>
        </Form.Group>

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

export default AddMenu;
