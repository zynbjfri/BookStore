"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Container, Row } from "react-bootstrap";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import GeneralError from "@/app/components/ui/GeneralError";

const Settings = () => {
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
  const [loading, setLoading] = useState(true);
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

        setSetting({ ...data, social: mergedSocial });
        if (data.logo) setLogoPreview(data.logo);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return (
    <Container fluid className="max-w-4xl mx-auto p-6 space-y-6">
      <Row>
        <main className="p-4">
          <h2 className="p-4 text-lg"> تنظیمات سایت</h2>
          {error && <GeneralError error={error} />}
          {loading ? (
            <LoadingSpinner />
          ) : (
            <>
              {logoPreview && (
                <div className="mt-4">
                  <h5>لوگو:</h5>
                  <div className="mt-2">
                    <img
                      src={logoPreview}
                      alt="لوگو سایت"
                      className="mt-2 w-25 h-25 object-contain border rounded"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-4 bg-white p-4 rounded shadow-sm text-sm">
                <div className="mt-2">
                  <strong>
                    عنوان سایت: {setting.siteTitle || "تعریف نشده"}
                  </strong>
                </div>
                <div className="mt-3">
                  <strong>
                    ایمیل پشتیبانی: {setting.supportEmail || "تعریف نشده"}
                  </strong>
                </div>
                <div className="mt-3">
                  <strong>
                    شماره تماس پشتیبانی: {setting.supportPhone || "تعریف نشده"}
                  </strong>
                </div>

                <div className="mt-3">
                  <strong>شبکه‌های اجتماعی:</strong>
                  <ul className="ms-4 mt-2 list-disc list-unstyled">
                    {Object.entries(setting.social).map(([platform, url]) => (
                      <li key={platform} className="mt-2">
                        {platform}: {url || "ثبت نشده"}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4">
                  <strong className="me-2">روش‌های پرداخت :</strong>{" "}
                  {Object.entries(setting.paymentMethods)
                    .filter(([_, isEnabled]) => isEnabled)
                    .map(([key]) =>
                      key === "gateway"
                        ? "درگاه پرداخت"
                        : key === "wallet"
                        ? "کیف پول"
                        : "پرداخت بانکی مستقیم"
                    )
                    .join("، ") || "هیچکدام فعال نیست"}
                </div>
                <div>
                  <p className="mt-4 text-gray-700 whitespace-pre-line">
                    <strong className="me-3">درباره ما:</strong>
                    {setting.about || "ثبت نشده"}
                  </p>
                </div>

                <div>
                  <p className="mt-4 text-gray-700 whitespace-pre-line">
                    <strong className="me-3">قوانین سایت:</strong>
                    {setting.rules || "ثبت نشده"}
                  </p>
                </div>

                <div>
                  <p className="mt-4 text-gray-700 whitespace-pre-line">
                    <strong className="me-3">تماس با ما:</strong>
                    {setting.contact || "ثبت نشده"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => router.push(`/admin/settings/${setting.id}`)}
                  className="btn-custom-add rounded p-2 mt-3"
                >
                  بروزرسانی تنظیمات
                </button>
              </div>
            </>
          )}
        </main>
      </Row>
    </Container>
  );
};

export default Settings;
