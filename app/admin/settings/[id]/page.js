"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Container, Row, Alert } from "react-bootstrap";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import GeneralError from "@/app/components/ui/GeneralError";

function prepareSettingForSend(setting) {
  const data = { ...setting };

  delete data._id;
  delete data.createdAt;
  delete data.updatedAt;

  if (data.paymentMethods && typeof data.paymentMethods === "object") {
    delete data.paymentMethods._id;
  }

  for (const key in data.paymentMethods) {
    if (typeof data.paymentMethods[key] === "string") {
      data.paymentMethods[key] = data.paymentMethods[key] === "true";
    }
  }

  return data;
}

const EditSettings = () => {
  const router = useRouter();
  const [setting, setSetting] = useState({
    logo: "",
    siteTitle: "",
    supportEmail: "",
    supportPhone: "",
    social: { instagram: "", telegram: "", whatsapp: "" },
    paymentMethods: { gateway: true, wallet: false, bank: false },
    about: "",
    rules: "",
    contact: "",
  });

  const [logoPreview, setLogoPreview] = useState("");
  const [logoFile, setLogoFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => {
        if (!res.ok) throw new Error("خطا در بارگذاری تنظیمات");
        return res.json();
      })
      .then((data) => {
        const mergedSocial = {
          instagram: data.social?.instagram || data.instagram || "",
          telegram: data.social?.telegram || data.telegram || "",
          whatsapp: data.social?.whatsapp || data.whatsapp || "",
        };

        setSetting({
          ...data,
          social: mergedSocial,
        });

        if (data.logo) setLogoPreview(data.logo);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const validate = () => {
    const newErrors = {};
    if (!setting.siteTitle.trim())
      newErrors.siteTitle = "عنوان سایت الزامی است.";
    if (!setting.supportEmail.trim()) {
      newErrors.supportEmail = "ایمیل پشتیبانی الزامی است.";
    } else if (
      !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(setting.supportEmail)
    ) {
      newErrors.supportEmail = "فرمت ایمیل نامعتبر است.";
    }
    if (!setting.supportPhone.trim())
      newErrors.supportPhone = "شماره تماس الزامی است.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field, value) => {
    setSetting((prev) => ({ ...prev, [field]: value }));
  };

  const handleSocialChange = (platform, value) => {
    setSetting((prev) => ({
      ...prev,
      social: { ...prev.social, [platform]: value },
    }));
  };

  const handlePaymentChange = (method) => {
    setSetting((prev) => ({
      ...prev,
      paymentMethods: {
        ...prev.paymentMethods,
        [method]: !prev.paymentMethods[method],
      },
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoPreview(URL.createObjectURL(file));
      setLogoFile(file);
    }
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    const formData = new FormData();

    if (logoFile) formData.append("logo", logoFile);

    const dataToSend = prepareSettingForSend(setting);
    formData.append("data", JSON.stringify(dataToSend));

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        body: formData,
      });

      const result = await res.json();

      if (!res.ok) throw new Error(result.error || "خطا در ذخیره تنظیمات");

      setMessage(result.message || "تنظیمات با موفقیت ذخیره شد");
      setError(null);
      router.push("/admin/settings");
    } catch (err) {
      setError(err.message);
      setMessage("");
    }
  };

  return (
    <Container fluid className="max-w-4xl mx-auto p-6 space-y-6">
      <Row>
        <main className="p-4">
          <h2 className="p-4 text-lg">ویرایش تنظیمات سایت</h2>
          {error && <GeneralError error={error} />}
          {message && <Alert variant="success">{message}</Alert>}
          {loading ? (
            <LoadingSpinner />
          ) : (
            <>
              <div>
                <label htmlFor="logo" className="block font-semibold ms-3 p-3">
                  لوگوی سایت
                </label>
                <input
                  id="logo"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="mt-2"
                />
                {logoPreview && (
                  <img
                    src={logoPreview}
                    alt="لوگو"
                    className="mt-2 w-25 h-25 object-contain border rounded"
                  />
                )}
              </div>

              <div>
                <label
                  htmlFor="siteTitle"
                  className="block font-semibold ms-3 p-4"
                >
                  عنوان سایت
                </label>
                <input
                  id="siteTitle"
                  type="text"
                  value={setting.siteTitle}
                  onChange={(e) => handleChange("siteTitle", e.target.value)}
                  className="w-full border px-5 py-2 mt-2 rounded"
                />
                {errors.siteTitle && (
                  <p className="text-danger text-sm mt-1 ms-3">
                    {errors.siteTitle}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="supportEmail"
                  className="block font-semibold ms-3 p-4"
                >
                  ایمیل پشتیبانی
                </label>
                <input
                  id="supportEmail"
                  type="email"
                  value={setting.supportEmail}
                  onChange={(e) => handleChange("supportEmail", e.target.value)}
                  className="w-full border px-3 py-2 mt-2 rounded"
                />
                {errors.supportEmail && (
                  <p className="text-danger text-sm mt-1 ms-3">
                    {errors.supportEmail}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="supportPhone"
                  className="block font-semibold ms-3 p-4"
                >
                  شماره تماس پشتیبانی
                </label>
                <input
                  id="supportPhone"
                  type="text"
                  value={setting.supportPhone}
                  onChange={(e) => handleChange("supportPhone", e.target.value)}
                  className="w-full border px-3 py-2 mt-2 rounded"
                />
                {errors.supportPhone && (
                  <p className="text-danger text-sm mt-1 ms-3">
                    {errors.supportPhone}
                  </p>
                )}
              </div>

              <div>
                <label className="block font-semibold mb-2 ms-3 p-4">
                  شبکه‌های اجتماعی
                </label>
                {Object.keys(setting.social).map((platform) => (
                  <input
                    key={platform}
                    type="text"
                    placeholder={`لینک ${platform}`}
                    value={setting.social[platform]}
                    onChange={(e) =>
                      handleSocialChange(platform, e.target.value)
                    }
                    className="w-full border px-5 py-2 mt-2 rounded ms-3"
                  />
                ))}
              </div>

              <div>
                <label className="block font-semibold mb-2 ms-3 p-4">
                  روش‌های پرداخت
                </label>
                {Object.entries(setting.paymentMethods).map(([key, value]) => (
                  <label key={key} className="block mt-1 ms-3">
                    <input
                      type="checkbox"
                      checked={value}
                      onChange={() => handlePaymentChange(key)}
                      className="me-2"
                    />
                    {key === "gateway"
                      ? "درگاه پرداخت"
                      : key === "wallet"
                      ? "کیف پول"
                      : "پرداخت بانکی مستقیم"}
                  </label>
                ))}
              </div>

              <div>
                <label htmlFor="about" className="block font-semibold ms-3 p-4">
                  متن درباره ما
                </label>
                <textarea
                  id="about"
                  value={setting.about}
                  onChange={(e) => handleChange("about", e.target.value)}
                  className="w-full border px-3 py-2 mt-2 rounded"
                  rows={3}
                />
                <label
                  htmlFor="rules"
                  className="block font-semibold mt-4 ms-3 p-4"
                >
                  قوانین سایت
                </label>
                <textarea
                  id="rules"
                  value={setting.rules}
                  onChange={(e) => handleChange("rules", e.target.value)}
                  className="w-full border px-3 py-2 mt-2 rounded"
                  rows={3}
                />
                <label
                  htmlFor="contact"
                  className="block font-semibold mt-4 ms-3 p-4"
                >
                  تماس با ما
                </label>
                <textarea
                  id="contact"
                  value={setting.contact}
                  onChange={(e) => handleChange("contact", e.target.value)}
                  className="w-full border px-3 py-2 mt-2 rounded"
                  rows={3}
                />
              </div>

              <div className="text-left mt-6">
                <button
                  onClick={handleSubmit}
                  className="btn-custom-add px-6 py-2 rounded ms-3"
                >
                  ذخیره تنظیمات
                </button>
              </div>
            </>
          )}
        </main>
      </Row>
    </Container>
  );
};

export default EditSettings;
