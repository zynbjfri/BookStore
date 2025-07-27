"use client";

import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt } from "react-icons/fa";

const ContactUs = () => {
  return (
    <div className="container py-5">
      <h1 className="text-center mb-5">تماس با ما</h1>

      <div className="row text-center">
        {/* شماره تماس */}
        <div className="col-md-4 mb-4">
          <div className="border rounded p-4 h-100 shadow-sm">
            <FaPhoneAlt size={30} className="icon mb-3" />
            <h5 className="mb-2">شماره تماس</h5>
            <p className="mb-1">021-910-1234</p>
            <small className="text-muted">
              پاسخگویی:شنبه تا چهارشنبه از ساعت ۹ تا ۱۸{" "}
            </small>
          </div>
        </div>

        {/* ایمیل */}
        <div className="col-md-4 mb-4">
          <div className="border rounded p-4 h-100 shadow-sm">
            <FaEnvelope size={30} className="icon mb-3" />
            <h5 className="mb-2">ایمیل</h5>
            <p className="mb-1">support@ketabkade.ir</p>
            <small className="text-muted">پاسخ در کمتر از ۲۴ ساعت</small>
          </div>
        </div>

        {/* آدرس */}
        <div className="col-md-4 mb-4">
          <div className="border rounded p-4 h-100 shadow-sm">
            <FaMapMarkerAlt size={30} className="icon mb-3" />
            <h5 className="mb-2">آدرس</h5>
            <p className="mb-1">تهران، خیابان انقلاب، پلاک ۱۰</p>
            <small className="text-muted">دفتر مرکزی</small>
          </div>
        </div>
      </div>
      <h4 className="mb-4">
        <FaPhoneAlt size={15} className="me-2" />
        با ما در تماس باشید
      </h4>
      <p>
        برای ارتباط با ما می‌توانید از فرم زیر استفاده کنید یا از طریق ایمیل و
        شماره تلفن با ما در تماس باشید.
      </p>

      <form className="mt-4">
        <div className="mb-3">
          <label htmlFor="name" className="form-label">
            نام
          </label>
          <input type="text" className="form-control" id="name" />
        </div>

        <div className="mb-3">
          <label htmlFor="email" className="form-label">
            ایمیل
          </label>
          <input type="email" className="form-control" id="email" />
        </div>

        <div className="mb-3">
          <label htmlFor="message" className="form-label">
            پیام
          </label>
          <textarea className="form-control" id="message" rows="5"></textarea>
        </div>

        <button type="submit" className="btn-custom-add">
          ارسال
        </button>
      </form>
    </div>
  );
};

export default ContactUs;
