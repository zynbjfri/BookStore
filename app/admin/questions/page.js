"use client";
import React, { useState, useEffect } from "react";
import { Container, Row, Alert, Table, Modal, Button } from "react-bootstrap";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import GeneralError from "@/app/components/ui/GeneralError";
import { CiEdit } from "react-icons/ci";
import { FaRegTrashCan } from "react-icons/fa6";
import { FaCheck } from "react-icons/fa";
import Link from "next/link";

const Questions = () => {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState("");

  // حالات مدال حذف
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [faqToDelete, setFaqToDelete] = useState(null);

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const res = await fetch("/api/questions");
        if (!res.ok) throw new Error("خطا در دریافت سوالات");
        const data = await res.json();

        const sortedData = data.sort((a, b) => a.order - b.order);
        setFaqs(sortedData);
      } catch (err) {
        setError(err.message || "خطای ناشناخته");
      } finally {
        setLoading(false);
      }
    };
    fetchFaqs();
  }, []);

  // باز کردن مدال حذف و تنظیم سوال مورد نظر
  const openDeleteModal = (faq) => {
    setFaqToDelete(faq);
    setShowDeleteModal(true);
  };

  // بستن مدال حذف
  const closeDeleteModal = () => {
    setFaqToDelete(null);
    setShowDeleteModal(false);
  };

  // حذف پس از تایید مدال
  const confirmDelete = async () => {
    if (!faqToDelete) return;

    try {
      const res = await fetch(`/api/questions/${faqToDelete._id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("حذف انجام نشد");

      setMessage("سوال حذف شد");
      setFaqs((prev) => prev.filter((item) => item._id !== faqToDelete._id));
    } catch (err) {
      setError(err.message || "خطا در حذف سوال");
    } finally {
      closeDeleteModal();
    }
  };

  const toggleStatus = async (id) => {
    const faqToToggle = faqs.find((faq) => faq._id === id);
    if (!faqToToggle) return;

    const updated = { ...faqToToggle, isActive: !faqToToggle.isActive };

    try {
      const res = await fetch(`/api/questions/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (!res.ok) throw new Error("خطا در بروزرسانی وضعیت");
      setFaqs((prev) => prev.map((item) => (item._id === id ? updated : item)));
      setMessage("وضعیت سوال تغییر کرد.");
    } catch (err) {
      setError(err.message || "خطا در تغییر وضعیت");
    }
  };

  const answeredFaqs = faqs.filter(
    (faq) => faq.isActive === true && faq.answer && faq.answer.trim() !== ""
  );

  const unansweredFaqs = faqs.filter(
    (faq) => faq.isActive === false || !faq.answer || faq.answer.trim() === ""
  );

  return (
    <Container fluid className="max-w-6xl mx-auto p-4">
      <Row>
        <main className="p-4">
          <h2 className="font-bold mb-4 text-right">مدیریت سوالات متداول</h2>

          {error && <GeneralError error={error} />}
          {message && <Alert variant="success">{message}</Alert>}

          {loading ? (
            <LoadingSpinner />
          ) : (
            <>
              {/* جدول سوالات پاسخ داده شده */}
              <div className="p-6 max-w-5xl mx-auto">
                <h3 className="mb-3 text-right text-purple-600">
                  سوالات پاسخ داده شده
                </h3>
                {answeredFaqs.length === 0 ? (
                  <p className="text-center">سوالی پاسخ داده نشده است.</p>
                ) : (
                  <Table
                    striped
                    bordered
                    hover
                    responsive
                    className="mb-5 text-center align-middle"
                  >
                    <thead className="bg-gray-200">
                      <tr>
                        <th className="p-1 text-center align-middle">
                          ترتیب نمایش
                        </th>
                        <th className="p-1 text-center align-middle">
                          عنوان سوال
                        </th>
                        <th className="p-1 text-center align-middle">
                          پاسخ سوال
                        </th>

                        <th className="p-1 text-center align-middle">وضعیت</th>
                        <th className="p-1 text-center align-middle">عملیات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {answeredFaqs.map((faq) => (
                        <tr key={faq._id} className="border-t">
                          <td className="p-2 text-center">{faq.order}</td>
                          <td className="p-2">{faq.question}</td>
                          <td className="p-2">{faq.answer}</td>
                          <td className="p-2 text-center">
                            <button
                              onClick={() => toggleStatus(faq._id)}
                              className="text-sm border-0"
                            >
                              {faq.isActive ? "✅ " : "❌ "}
                            </button>
                          </td>
                          <td className="p-2 text-center">
                            <div className="d-flex justify-content-center align-items-center gap-3">
                              <Link
                                href={`/admin/questions/${faq._id}`}
                                className="btn-custom-edit rounded px-1"
                              >
                                <CiEdit /> ویرایش
                              </Link>
                              <button
                                onClick={() => openDeleteModal(faq)}
                                className="btn-custom-delete rounded"
                              >
                                <FaRegTrashCan /> حذف
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </div>

              {/* جدول سوالات پاسخ داده نشده یا غیر فعال */}
              <div className="p-6 max-w-5xl mx-auto">
                <h3 className="mb-3 text-right text-purple-600">
                  سوالات پاسخ داده نشده یا غیرفعال
                </h3>
                {unansweredFaqs.length === 0 ? (
                  <p className="text-center">
                    هیچ سوال غیرفعال یا بدون پاسخ وجود ندارد.
                  </p>
                ) : (
                  <Table
                    striped
                    bordered
                    hover
                    responsive
                    className="text-center align-middle"
                  >
                    <thead className="bg-gray-200">
                      <tr>
                        <th className="p-1 text-center align-middle">
                          عنوان سوال
                        </th>
                        <th className="p-1 text-center align-middle">
                          پاسخ سوال
                        </th>

                        <th className="p-1 text-center align-middle">وضعیت</th>
                        <th className="p-1 text-center align-middle">عملیات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {unansweredFaqs
                        .sort((a, b) => a.order - b.order) // اول مرتب می‌کنیم بر اساس order واقعی
                        .map((faq, index) => (
                          <tr key={faq._id} className="border-t">
                            <td className="p-2">{faq.question}</td>
                            <td className="p-2">
                              {faq.answer || <em>بدون پاسخ</em>}
                            </td>
                            {/* اینجا order جدید نمایش داده میشه */}
                            <td className="p-2 text-center">
                              <button
                                onClick={() => toggleStatus(faq._id)}
                                className="text-sm border-0"
                              >
                                {faq.isActive ? "✅ " : "❌ "}
                              </button>
                            </td>
                            <td className="p-2 text-center">
                              <div className="d-flex justify-content-center align-items-center gap-3">
                                <Link
                                  href={`/admin/questions/${faq._id}`}
                                  className="btn-custom-file rounded px-1"
                                >
                                  <FaCheck /> پاسخ
                                </Link>
                                <button
                                  onClick={() => openDeleteModal(faq)}
                                  className="btn-custom-delete rounded"
                                >
                                  <FaRegTrashCan /> حذف
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </Table>
                )}
              </div>
            </>
          )}

          {/* مدال حذف */}
          <Modal show={showDeleteModal} onHide={closeDeleteModal} centered>
            <Modal.Header closeButton>
              <Modal.Title>تأیید حذف سوال</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {faqToDelete ? (
                <p>
                  آیا مطمئن هستید که می‌خواهید سوال "{faqToDelete.question}" را
                  حذف کنید؟
                </p>
              ) : (
                <p>هیچ سوالی انتخاب نشده است.</p>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={closeDeleteModal}>
                لغو
              </Button>
              <Button variant="danger" onClick={confirmDelete}>
                حذف کن
              </Button>
            </Modal.Footer>
          </Modal>
        </main>
      </Row>
    </Container>
  );
};

export default Questions;
