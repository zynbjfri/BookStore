"use client";

import React, { useEffect, useState } from "react";
import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt } from "react-icons/fa";

const ContactUs = () => {
  const [contactInfo, setContactInfo] = useState({
    phone: "",
    email: "",
    address: "",
  });

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => setContactInfo(data.contactInfo || {}))
      .catch((err) => {
        console.error("Error fetching settings:", err);
      });
  }, []);

  return (
    <div className="container content-wrapper" >
      <h1 className="text-center mb-5">تماس با ما</h1>

      <div className="row text-center">
        <div className="col-md-4 mb-4">
          <div className="border rounded p-4 h-100 shadow-sm">
            <FaPhoneAlt size={30} className="icon mb-3" />
            <h5 className="mb-2">شماره تماس</h5>
            <p className="mb-1">{contactInfo.phone || "در حال بارگذاری..."}</p>
            <small className="text-muted">
              پاسخگویی:شنبه تا چهارشنبه از ساعت ۹ تا ۱۸
            </small>
          </div>
        </div>

        <div className="col-md-4 mb-4">
          <div className="border rounded p-4 h-100 shadow-sm">
            <FaEnvelope size={30} className="icon mb-3" />
            <h5 className="mb-2">ایمیل</h5>
            <p className="mb-1">{contactInfo.email || "در حال بارگذاری..."}</p>
            <small className="text-muted">پاسخ در کمتر از ۲۴ ساعت</small>
          </div>
        </div>

        <div className="col-md-4 mb-4">
          <div className="border rounded p-4 h-100 shadow-sm">
            <FaMapMarkerAlt size={30} className="icon mb-3" />
            <h5 className="mb-2">آدرس</h5>
            <p className="mb-1">
              {contactInfo.address || "در حال بارگذاری..."}
            </p>
            <small className="text-muted">دفتر مرکزی</small>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactUs;
