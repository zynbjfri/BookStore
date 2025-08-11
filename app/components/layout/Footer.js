"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { FaInstagram, FaTelegram, FaWhatsapp } from "react-icons/fa";

const Footer = () => {
  const [social, setSocial] = useState({
    instagram: "",
    telegram: "",
    whatsapp: "",
  });

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => {
        if (!res.ok) throw new Error("خطا در دریافت تنظیمات");
        return res.json();
      })
      .then((data) => {
        if (data?.social) {
          setSocial(data.social);
        }
      })
      .catch((err) => {
        console.error("خطا در دریافت اطلاعات شبکه‌های اجتماعی:", err);
      });
  }, []);

  return (
    <footer className="bg-white border-t text-sm text-gray-700 mt-10">
      <hr className="shadow mt-6" />

      <section className="max-w-7xl mx-auto px-4 py-10">
        <section className="d-flex justify-content-between flex-wrap gap-4 mx-5">
          <section
            className="d-flex flex-column mb-4 text-end"
            style={{ minWidth: "150px", maxWidth: "300px" }}
          >
            <p
              className="text-muted small"
              style={{
                lineHeight: "1.9",
                fontSize: "13px",
                textAlign: "justify",
              }}
            >
              فروشگاه اینترنتی کتاب <strong>کتابکده</strong> جایی برای خرید
              آنلاین و دانلود کتاب‌های صوتی و الکترونیکی است. در کتاب‌فروشی
              آنلاین کتابکده هزاران کتاب گویا و الکترونیکی در دسترس است که در
              میان آن‌ها کتاب‌های رایگان نیز وجود دارد. می‌توانید آن‌ها را
              خریداری یا به‌صورت امانی دریافت و در موبایل، تبلت، رایانه یا
              وب‌سایت مطالعه یا گوش دهید.
            </p>
          </section>
          <div className="d-flex justify-content-between flex-wrap gap-4 mx-5">
            <section
              className="d-flex flex-column me-4 mb-4"
              style={{ minWidth: "150px" }}
            >
              <h6 className="header-style mb-3">کتابکده</h6>
              <ul className="list-unstyled">
                <li>
                  <Link className="link-style" href={"/about"}>
                    درباره کتابکده
                  </Link>
                </li>
                <li>
                  <Link className="link-style" href={"/employ"}>
                    فرصت شغلی
                  </Link>
                </li>
                <li>
                  <Link className="link-style" href={"/contact-us"}>
                    تماس با ما
                  </Link>
                </li>
                <li>
                  <Link className="link-style" href={"/questions"}>
                    سوالات متداول{" "}
                  </Link>
                </li>
              </ul>
            </section>

            <section
              className="d-flex flex-column me-4 mb-4"
              style={{ minWidth: "150px" }}
            >
              <h6 className="header-style mb-3">راهنما و پشتیبانی</h6>
              <ul className="list-unstyled">
                <li>
                  <Link className="link-style" href={"/shoppingGuide"}>
                    راهنمای خرید
                  </Link>
                </li>
                <li>
                  <Link className="link-style" href={"/rules"}>
                    شرایط استفاده
                  </Link>
                </li>
                <li>
                  <Link className="link-style" href={"/privacy"}>
                    حریم خصوصی
                  </Link>
                </li>
              </ul>
            </section>
          </div>

          <div>
            <section className="d-flex flex-column justify-content-center gap-3 mb-4">
              <h6 className="header-style mb-3">شبکه های اجتماعی</h6>
              <div className="d-flex justify-content-center align-items-center gap-2">
                {social.telegram && (
                  <a
                    href={social.telegram}
                    target="_blank"
                    className="icon fs-4"
                  >
                    <FaTelegram />
                  </a>
                )}
                {social.instagram && (
                  <a
                    href={social.instagram}
                    target="_blank"
                    className="icon fs-4"
                  >
                    <FaInstagram />
                  </a>
                )}
                {social.whatsapp && (
                  <a
                    href={social.whatsapp}
                    target="_blank"
                    className="icon fs-4"
                  >
                    <FaWhatsapp />
                  </a>
                )}
              </div>
            </section>
          </div>
        </section>

        {/* کپی‌رایت */}
        <section className="text-center mt-6 text-xs text-gray-500">
          © کلیه حقوق این سایت محفوظ و متعلق به فروشگاه اینترنتی کتاب کتابکده
          است.
        </section>
        <section className="text-center text-gray-400 text-xs mt-1">
          @Ketabkadeh.com v3.215.0
        </section>
      </section>
    </footer>
  );
};

export default Footer;
