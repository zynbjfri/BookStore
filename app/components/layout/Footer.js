"use client";
import Link from "next/link";
import React from "react";
import { FaInstagram, FaTelegram, FaWhatsapp } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="bg-white border-t text-sm text-gray-700 mt-10 ">
      <section className=" max-w-7xl mx-auto px-4 py-10">
        {/* ستون‌های محتوایی */}
        <div className="d-flex justify-content-between flex-wrap gap-4 mx-5">
          <section
            className="d-flex flex-column me-4 mb-4"
            style={{ minWidth: "150px" }}
          >
            <h6 className="header-style mb-3">کتابکده</h6>
            <ul className="list-unstyled">
              <li>
                <Link
                  className="text-decoration-none text-black"
                  href={"/page/about"}
                >
                  درباره کتابکده
                </Link>
              </li>
              <li>
                <Link
                  className="text-decoration-none text-black"
                  href={"/page/terms"}
                >
                  شرایط استفاده
                </Link>
              </li>
              <li>
                <Link
                  className="text-decoration-none text-black"
                  href={"/page/privacy"}
                >
                  حریم خصوصی
                </Link>
              </li>
            </ul>
          </section>

          <section
            className="d-flex flex-column me-4 mb-4"
            style={{ minWidth: "150px" }}
          >
            <h6 className="header-style mb-3">دسته‌بندی پیشنهادی</h6>
            <ul className="list-unstyled">
              <li>رمان عاشقانه</li>
              <li>نمایشنامه</li>
              <li>کتاب شعر</li>
            </ul>
          </section>

          <section
            className="d-flex flex-column me-4 mb-4"
            style={{ minWidth: "150px" }}
          >
            <h6 className="header-style mb-3">خدمات مشتریان</h6>
            <ul className="list-unstyled">
              <li>
                <a
                  href="/page/contact-us"
                  className="text-decoration-none text-black"
                >
                  تماس با ما
                </a>
              </li>
              <li>
                <a href="#" className="text-decoration-none text-black">
                  سوال‌های متداول
                </a>
              </li>
              <li>
                <a href="#" className="text-decoration-none text-black">
                  هدیه اشتراک بی‌نهایت
                </a>
              </li>
            </ul>
          </section>

          <section className="d-flex flex-column gap-3 mb-4">
            <h6 className="header-style mb-3">شبکه های اجتماعی</h6>
            <div className="d-flex justify-content-between me-4 mb-4">
              <a href="https://t.me/ketabrah" className="icon  fs-4">
                <FaTelegram />
              </a>
              <a
                href="https://www.instagram.com/ketabrah"
                className="icon  fs-4"
              >
                <FaInstagram />
              </a>
              <a href="#" className="icon fs-4">
                <FaWhatsapp />
              </a>
            </div>
          </section>
        </div>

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
