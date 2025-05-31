"use client";
import RegisterForm from "@/app/components/ui/auth/RegisterForm";
import Link from "next/link";
import React from "react";
import "@/app/styles/auth.css";
import { Carousel, Col } from "react-bootstrap";
import Image from "next/image";

const Register = () => {
  return (
    <div className="d-flex align-items-stretch">
      <Col
        className="auth-right-box flex-column justify-content-between d-none d-md-flex"
        md={4}
      >
        <Carousel
          indicators
          controls={false}
          interval={4000}
          fade={false}
          className="mt-5 custom-carousel"
          style={{ marginTop: "100px" }}
        >
          <Carousel.Item>
            <div className="d-flex flex-column justify-content-center align-items-center">
              <Image src="/img1.svg" alt="slider 1" width={264} height={230} />
              <div className="text-center">
                تمام تلاش مان را میکنیم تا از
                <div className="fs-5">خواندن و شنیدن کتاب ها</div>
                لذت ببری.
              </div>
            </div>
          </Carousel.Item>
          <Carousel.Item>
            <div className="d-flex flex-column justify-content-center align-items-center">
              <Image src="/img2.svg" width={264} height={230} alt="slider 1" />
              <div className="text-center">
                میتوانی
                <div className="fs-5">بیش از 80 هزار کتاب</div>
                را قانونی دانلود کنی .
              </div>
            </div>
          </Carousel.Item>
        </Carousel>

        <div>
          <Image
            src="/Over-Back.svg"
            width={630}
            height={157}
            alt="slider-background"
          />
        </div>
      </Col>

      <Col
        className="auth-left-box d-flex justify-content-center align-items-center flex-column"
        md={8}
      >
        <p className="welcome-text fw-bold"> خوش آمدی {":)"}</p>
        <h1 className="title fw-bold">ثبت‌ نام و ساخت حساب کاربری</h1>
        <RegisterForm />
        <div className="my-3 or-text">یا</div>
        <div className="otp-link">
          <Link href="/auth/otp">ورود با رمز یکبار مصرف</Link>
        </div>
        <hr className="my-4" />

        <div>
          حساب کاربری دارید؟ <Link href="/auth/login">ورود</Link>
        </div>
        <div className="mt-4">
          ثبت نام شما به معنی پذیرش قوانین استفاده از طاقچه است.
        </div>
      </Col>
    </div>
  );
};

export default Register;
