"use client";
import GeneralError from "@/app/components/ui/GeneralError";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import ConfirmDeleteModal from "@/app/components/ui/ConfirmDeleteModal";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { Table } from "react-bootstrap";
import { AiOutlineDelete, AiOutlineEdit, AiOutlinePlus } from "react-icons/ai";

const Tags = () => {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState("");

  // وضعیت مدال حذف
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [tagToDelete, setTagToDelete] = useState(null);

  // دریافت لیست برچسب‌ها
  const fetchTags = async () => {
    try {
      const res = await fetch("/api/tags");
      if (!res.ok) throw new Error("خطا در دریافت برچسب‌ها");
      const data = await res.json();
      data.sort((a, b) => a.name.localeCompare(b.name));
      setTags(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTags();
  }, []);

  // باز کردن مدال حذف
  const confirmDelete = (tag) => {
    setTagToDelete(tag);
    setShowDeleteModal(true);
  };

  // حذف برچسب
  const handleDelete = async () => {
    if (!tagToDelete) return;
    try {
      const res = await fetch(`/api/tags/${tagToDelete._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("حذف برچسب موفق نبود");
      setTags((prev) => prev.filter((t) => t._id !== tagToDelete._id));
      setSuccess("برچسب با موفقیت حذف شد");
    } catch (err) {
      setError(err.message);
    } finally {
      setShowDeleteModal(false);
      setTagToDelete(null);
    }
  };

  // پاک‌کردن پیام موفقیت بعد از 3 ثانیه
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  return (
    <>
      <div className="admin-header">
        <h4 className="my-4">مدیریت برچسب‌ها</h4>
        <Link href="tags/add" className="btn-custom-add">
          <AiOutlinePlus />
          افزودن
        </Link>
      </div>

      {error && <GeneralError error={error} />}
      {success && (
        <div className="alert alert-success text-center mx-3">{success}</div>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : (
        <Table
          striped
          bordered
          hover
          responsive
          className="align-middle custom-table"
        >
          <thead className="custom-header">
            <tr className="text-center">
              <th>شناسه</th>
              <th>نام</th>
              <th>وضعیت</th>
              <th>عملیات</th>
            </tr>
          </thead>
          <tbody>
            {tags.map((tag, index) => (
              <tr key={tag._id} className="text-center">
                <td>{index + 1}</td>
                <td>{tag.name}</td>
                <td>
                  {tag.isActive ? (
                    <div className="status-active">فعال</div>
                  ) : (
                    <div className="status-inactive">غیرفعال</div>
                  )}
                </td>
                <td>
                  <div className="btn-group-inline">
                    <Link
                      href={`/admin/tags/edit/${tag._id}`}
                      className="btn-custom-edit"
                    >
                      <AiOutlineEdit /> ویرایش
                    </Link>
                    <button
                      onClick={() => confirmDelete(tag)}
                      className="btn-custom-delete"
                    >
                      <AiOutlineDelete /> حذف
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      {/* مدال تأیید حذف */}
      <ConfirmDeleteModal
        show={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="تأیید حذف برچسب"
        message={
          tagToDelete
            ? `آیا از حذف برچسب "${tagToDelete.name}" مطمئن هستید؟`
            : "آیا از حذف این برچسب مطمئن هستید؟"
        }
      />
    </>
  );
};

export default Tags;
