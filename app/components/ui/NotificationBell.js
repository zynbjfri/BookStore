"use client";

import React from "react";
import { FaBell, FaQuestionCircle } from "react-icons/fa";

export default function NotificationBell({
  hasNewQuestion,
  onClick,
  showNotification,
}) {
  return (
    <div className="notification-bell" onClick={onClick} title="اعلان‌ها">
      <FaBell size={16} />
      {hasNewQuestion && <span className="notification-dot" />}

      {showNotification && (
        <div
          className={`notification-popup ${
            hasNewQuestion ? "new-question" : ""
          }`}
        >
          {hasNewQuestion && <FaQuestionCircle className="question-icon" />}
          <span>
            {hasNewQuestion
              ? "سوال جدید ثبت شده است"
              : "داده جدید ثبت نشده است"}
          </span>
        </div>
      )}
    </div>
  );
}
