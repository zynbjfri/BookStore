"use client";
import { useEffect, useState } from "react";
import GeneralError from "@/app/components/ui/GeneralError";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { Table } from "react-bootstrap";
import { AiOutlineDelete, AiOutlineEdit, AiOutlinePlus } from "react-icons/ai";

const Tags = () => {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState("");

  // دریافت لیست برچسب‌ها
  useEffect(() => {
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
    fetchTags();
  }, []);

  // حذف برچسب
  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/tags/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("حذف برچسب موفق نبود");
      setTags(tags.filter((tag) => tag._id !== id));
      setSuccess("برچسب با موفقیت حذف شد");
    } catch (err) {
      setError(err.message);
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
      <div className="d-flex justify-content-between align-items-center m-3">
        <h4 className="my-4">مدیریت برچسب ها</h4>

        <Link href="tags/add" className="btn-custom-add">
          <AiOutlinePlus />
          افزودن
        </Link>
      </div>
      {error && <GeneralError error={error} />}
      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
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
                <th className="text-center">نام</th>
                <th className="text-center align-middle">وضعیت</th>
                <th className="text-center align-middle">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {tags.map((tag, index) => {
                return (
                  <tr key={index} className="text-center">
                    <td>{index + 1}</td>
                    <td className="text-center align-middle">{tag.name}</td>
                    <td>
                      {tag.isActive ? (
                        <div className="text-black rounded w-75 d-flex justify-content-center align-items-center mx-auto">
                          فعال
                        </div>
                      ) : (
                        <div className="text-danger rounded w-75 d-flex justify-content-center align-items-center mx-auto">
                          غیرفعال
                        </div>
                      )}
                    </td>
                    <td className="text-center align-middle">
                      <div className="btn-group-inline text-center">
                        <Link
                          href={`/admin/tags/edit/${tag._id}`}
                          className="btn-custom-edit"
                        >
                          <AiOutlineEdit />
                          ویرایش
                        </Link>
                        <button
                          onClick={() => handleDelete(tag._id)}
                          className="btn-custom-delete"
                        >
                          <AiOutlineDelete />
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </>
      )}
    </>
  );
};

export default Tags;
