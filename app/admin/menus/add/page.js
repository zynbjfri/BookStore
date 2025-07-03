"use client";
import { externalRegex, internalRegex, titleRegex } from "@/app/utils/regex";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Alert, Form } from "react-bootstrap";

const AddMenu = () => {
  const [form, setForm] = useState({
    title: "",
    url: "",
    type: "internal",
    order: 0,
    parent: "",
    isActive: true,
  });
  const [formLoading, setFormLoading] = useState(false);
  const [menuLoading, setMenuLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [formErrorVariant, setFormErrorVariant] = useState("success");
  const [parentMenuOptions, setParentMenuOptions] = useState([]);
  const router = useRouter();

  useEffect(() => {
    setMenuLoading(true);
    const fetchMenu = async () => {
      try {
        const res = await fetch("/api/menus");
        const data = await res.json();
        setParentMenuOptions(data.sort((a, b) => a.order - b.order));
      } catch (err) {
        console.error("خطا در گرفتن منوها", err);
      } finally {
        setMenuLoading(false);
      }
    };
    fetchMenu();
  }, []);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formLoading) return;
    setFormLoading(true);
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setFormLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/menus/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const { message } = await res.json();
        setFormError(message || "خطای ناشناخته");
        setFormErrorVariant("danger");
        return;
      } else {
        setForm({
          title: "",
          url: "",
          type: "internal",
          order: 0,
          parent: "",
          isActive: false,
        });
        setFormError("منو با موفقیت اضافه شد.");
        setFormErrorVariant("success");
        setTimeout(() => {
          router.push("/admin/menus");
        }, 1000);
      }
    } catch (err) {
      console.error("خطا در ارسال فرم", err);
      setFormError("خطا در ارسال فرم");
      setFormErrorVariant("danger");
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <>
      <h2 className="my-4">افزودن منو جدید</h2>
      {formError && (
        <Alert variant={formErrorVariant} role="alert">
          {formError}
        </Alert>
      )}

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
          <Form.Select
            name="parent"
            value={form.parent}
            onChange={handleChange}
            disabled={menuLoading || parentMenuOptions.length === 0}
          >
            <option value="">ندارد (منوی اصلی)</option>
            {menuLoading ? (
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
          disabled={formLoading}
        >
          {formLoading ? "در حال ذخیره..." : "ذخیره"}
        </button>
      </Form>
    </>
  );
};

export default AddMenu;
