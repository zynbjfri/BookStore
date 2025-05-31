"use client";
import React, { useState } from "react";
import TextInput from "../../common/TextInput";
import { toast } from "react-toastify";

const RegisterForm = () => {
  const [form, setForm] = useState({
    email: "",
    mobile: "",
    password: "",
    username: "",
    firstname: "",
    lastname: "",
    password: "",
    repassword: "",
  });
  const regex = {
    mobile: /^(\+98|0)?9\d{9}$/,
    email: /^[\w.-]+@[a-zA-Z\d-]+\.[a-zA-Z]{2,}$/,
    username: /^[a-zA-Z0-9_]{3,20}$/,
    name: /^[آ-یءٔ\s]{2,30}$/,
    password: /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
  };
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // اعتبارسنجی

    if (!form.mobile.trim() || !regex.mobile.test(form.mobile.trim())) {
      toast.error("شماره موبایل وارد شده معتبر نیست.");
    }

    if (!form.email.trim() || !regex.email.test(form.email.trim())) {
      toast.error(" ایمیل وارد شده معتبر نیست.");
    }

    if (!form.username.trim() || !regex.username.test(form.username.trim())) {
      toast.error(
        "نام کاربری باید بین ۳ تا ۲۰ کاراکتر و فقط شامل حروف انگلیسی، عدد و آندرلاین (_) باشد."
      );
    }

    if (!form.firstname.trim() || !regex.name.test(form.firstname.trim())) {
      toast.error(
        "نام باید فقط شامل حروف فارسی باشد و حداقل ۲ حرف داشته باشد."
      );
    }
    if (!form.lastname.trim() || !regex.name.test(form.lastname.trim())) {
      toast.error(
        "نام خانوادگی باید فقط شامل حروف فارسی باشد و حداقل ۲ حرف داشته باشد."
      );
    }
    if (!form.password.trim() || !regex.password.test(form.password.trim())) {
      toast.error(
        "رمز عبور باید حداقل ۸ کاراکتر، شامل حروف، عدد و یک کاراکتر خاص مانند !@#$ باشد."
      );
    }

    // if (!name || name.trim().length < 3 || name.trim().length > 30) {
    //   toast.error("نام و نام خانوادگی باید بین 3 تا 30 کاراکتر باشد.");
    // }

    // if (Object.keys(errs).length === 0) {
    //   console.log("ارسال فرم:", form);
    // }
  };

  return (
    <div className="col-8">
      <form onSubmit={handleSubmit} className="row">
        <TextInput
          label="ایمیل"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          required
          wrapperClassName="col-12"
        />
        <TextInput
          label="شماره موبایل"
          name="mobile"
          type="tel"
          value={form.mobile}
          onChange={handleChange}
          error={errors.mobile}
          required
          wrapperClassName="col-6"
        />
        <TextInput
          label="نام کاربری"
          name="username"
          type="text"
          value={form.username}
          onChange={handleChange}
          error={errors.username}
          required
          wrapperClassName="col-6"
        />
        <TextInput
          label="نام"
          name="firstname"
          type="text"
          value={form.firstname}
          onChange={handleChange}
          error={errors.firstname}
          required
          wrapperClassName="col-6"
        />
        <TextInput
          label="نام خانوادگی"
          name="lastname"
          type="text"
          value={form.lastname}
          onChange={handleChange}
          error={errors.lastname}
          required
          wrapperClassName="col-6"
        />
        <TextInput
          label="رمز عبور"
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          required
          wrapperClassName="col-6"
        />
        <TextInput
          label="تکرار رمز عبور"
          name="repassword"
          type="password"
          value={form.repassword}
          onChange={handleChange}
          error={errors.repassword}
          required
          wrapperClassName="col-6"
        />
        <button type="submit" className="btn-custom-add d-block w-50 mt-5 mx-auto">
          ثبت نام
        </button>
      </form>
    </div>
  );
};

export default RegisterForm;
