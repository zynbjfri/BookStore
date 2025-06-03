"use client";
import React, { useState } from "react";
import TextInput from "../../common/TextInput";
import { useSearchParams } from "next/navigation";

const OtpForm = () => {
  const [form, setForm] = useState({
    phoneNumber: "",
    otpCode: "",
  });

  const searchParams = useSearchParams();
  console.log(searchParams.get("type"))

  const [errors, setErrors] = useState("");

  const handleChange = () => {};

  const handleSubmit = () => {};

  return (
    <div className="col-8">
      <form onSubmit={handleSubmit} className="row">
        <TextInput
          label="شماره موبایل"
          name="phoneNumber"
          type="tel"
          value={form.phoneNumber}
          onChange={handleChange}
          error={errors.phoneNumber}
          required
          wrapperClassName="col-12"
        />
        <TextInput
          label="کد تایید"
          name="otp"
          type="text"
          value={form.otpCode}
          onChange={handleChange}
          error={errors.otpCode}
          required
          wrapperClassName="col-12"
        />

        <button
          type="submit"
          className="btn-custom-add d-block w-50 mt-5 mx-auto"
        >
          تایید کد
        </button>
      </form>
    </div>
  );
};

export default OtpForm;
