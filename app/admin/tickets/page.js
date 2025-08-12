"use client";
import React, { useEffect, useState } from "react";
import { Container, Row, Alert, Table } from "react-bootstrap";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import GeneralError from "@/app/components/ui/GeneralError";
import ConfirmDeleteModal from "@/app/components/ui/ConfirmDeleteModal";
import moment from "moment-jalaali";
import { FaRegTrashCan } from "react-icons/fa6";
import { CiEdit } from "react-icons/ci";
import { AiOutlinePlus } from "react-icons/ai";
import Link from "next/link";

moment.loadPersian({ dialect: "persian-modern" });

const Tickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState("");

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [ticketToDelete, setTicketToDelete] = useState(null);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/tickets");
      if (!res.ok) throw new Error("خطا در دریافت داده‌ها");
      const data = await res.json();
      data.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      setTickets(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const confirmDelete = (ticket) => {
    setTicketToDelete(ticket);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!ticketToDelete) return;
    try {
      const res = await fetch(`/api/tickets/${ticketToDelete._id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("حذف تیکت با مشکل مواجه شد");
      setTickets((prev) => prev.filter((t) => t._id !== ticketToDelete._id));
      setMessage("تیکت با موفقیت حذف شد.");
    } catch (err) {
      setError(err.message);
    } finally {
      setShowDeleteModal(false);
      setTicketToDelete(null);
    }
  };

  return (
    <Container fluid className="max-w-6xl mx-auto p-4">
      <Row>
        <main className="p-4">
          <div className="admin-header">
            <h4 className="font-bold mb-4 text-right">
              مدیریت تیکت‌های پشتیبانی
            </h4>
          </div>

          {error && <GeneralError error={error} />}
          {message && <Alert variant="success">{message}</Alert>}

          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="overflow-auto">
              <Link
                href="tickets/add"
                className="btn-custom-add px-2 py-1 rounded mt-3"
              >
                <AiOutlinePlus />
                افزودن
              </Link>
              <Table
                striped
                bordered
                hover
                responsive
                className="mt-5 text-center align-middle text-table"
              >
                <thead>
                  <tr>
                    <th>شناسه</th>
                    <th>عنوان تیکت</th>
                    <th>کاربر</th>
                    <th>متن پیام</th>
                    <th>پاسخ ادمین</th>
                    <th>وضعیت</th>
                    <th>تاریخ ایجاد</th>
                    <th>عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map((ticket, index) => (
                    <tr key={ticket._id}>
                      <td>{index + 1}</td>
                      <td>{ticket.title}</td>
                      <td>
                        {`${ticket.user?.firstname || ""} ${
                          ticket.user?.lastname || ""
                        }`.trim() || "نام نامشخص"}
                      </td>
                      <td>{ticket.message}</td>
                      <td>{ticket.adminReply || "-"}</td>
                      <td>
                        <span
                          className={`badge ${
                            ticket.status === "پاسخ داده شده"
                              ? "bg-success py-2"
                              : ticket.status === "در انتظار پاسخ"
                              ? "bg-warning py-2"
                              : "bg-secondary py-2"
                          }`}
                        >
                          {ticket.status}
                        </span>
                      </td>
                      <td>
                        {moment(ticket.createdAt).format("jYYYY/jMM/jDD HH:mm")}
                      </td>
                      <td>
                        <div className="d-flex gap-2 justify-content-end mt-2">
                          <Link
                            href={`/admin/tickets/${ticket._id}`}
                            className="btn-custom-edit rounded px-1"
                          >
                            <CiEdit />
                            ویرایش
                          </Link>
                          <button
                            onClick={() => confirmDelete(ticket)}
                            className="btn-custom-delete rounded"
                          >
                            <FaRegTrashCan />
                            حذف
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}

          {/* مدال تایید حذف */}
          <ConfirmDeleteModal
            show={showDeleteModal}
            onClose={() => setShowDeleteModal(false)}
            onConfirm={handleDelete}
            title="تأیید حذف تیکت"
            message={
              ticketToDelete
                ? `آیا از حذف تیکت "${ticketToDelete.title}" مطمئن هستید؟`
                : "آیا از حذف این تیکت مطمئن هستید؟"
            }
          />
        </main>
      </Row>
    </Container>
  );
};

export default Tickets;
