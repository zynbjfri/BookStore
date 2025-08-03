"use client";
import React, { useState, useEffect } from "react";
import { Container, Row, Alert, Table } from "react-bootstrap";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import GeneralError from "@/app/components/ui/GeneralError";
import { CiEdit } from "react-icons/ci";
import { FaRegTrashCan } from "react-icons/fa6";
import { AiOutlinePlus } from "react-icons/ai";
import Link from "next/link";

const Questions = () => {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState("");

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

  const handleDelete = async (id) => {
    if (!confirm("آیا مطمئن هستید؟")) return;
    try {
      await fetch(`/api/questions/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("حذف انجام نشد");
      setMessage("سوال حذف شد");
      setFaqs((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.message || "خطا در حذف سوال");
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
            <div className="p-6 max-w-5xl mx-auto">
              <Link
                href="/admin/questions/add"
                className="btn-custom-add  px-2 py-1 rounded mt-3"
              >
                <AiOutlinePlus />
                افزودن
              </Link>

              <Table
                striped
                bordered
                hover
                responsive
                className=" mt-5 text-center align-middle"
              >
                <thead className="bg-gray-200">
                  <tr>
                    <th className="p-1 text-center align-middle">عنوان سوال</th>
                    <th className="p-1 text-center align-middle">پاسخ سوال</th>
                    <th className="p-1 text-center align-middle">
                      ترتیب نمایش
                    </th>
                    <th className="p-1 text-center align-middle">وضعیت</th>
                    <th className="p-1 text-center align-middle">عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {faqs.map((faq) => (
                    <tr key={faq._id} className="border-t">
                      <td className="p-2">{faq.question}</td>
                      <td className="p-2">{faq.answer}</td>
                      <td className="p-2 text-center">{faq.order}</td>
                      <td className="p-2 text-center">
                        <button
                          onClick={() => toggleStatus(faq._id)}
                          className="text-sm border-0"
                        >
                          {faq.isActive ? "✅ " : "❌ "}
                        </button>
                      </td>
                      <td className="p-2 text-center">
                        <div className="d-flex justify-center gap-3">
                          <Link
                            href={`/admin/questions/${faq._id}`}
                            className="btn-custom-edit rounded px-1"
                          >
                            <CiEdit /> ویرایش
                          </Link>
                          <button
                            onClick={() => handleDelete(faq._id)}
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
            </div>
          )}
        </main>
      </Row>
    </Container>
  );
};

export default Questions;
