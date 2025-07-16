"use client";
import { useEffect, useState } from "react";
import GeneralError from "@/app/components/ui/GeneralError";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import Link from "next/link";
<<<<<<< HEAD
import { Container, Row, Col, Table } from "react-bootstrap";
=======
import React, { useEffect, useState } from "react";
import { Table } from "react-bootstrap";
>>>>>>> main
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
<<<<<<< HEAD
    <Container fluid>
      <Row className="vh-100">
        <Col md={3} className="p-0">
          <Sidebar />
        </Col>
        <Col md={9}>
          <Header />
          <main className="p-4">
            <div className="d-flex justify-content-between align-items-center m-3">
              <h4 className="my-4">مدیریت برچسب‌ها</h4>
              <Link href="/admin/tags/add" className="btn-custom-add">
                <AiOutlinePlus /> افزودن
              </Link>
            </div>

            {success && <div className="alert alert-success">{success}</div>}
            {error && <GeneralError error={error} />}

            {loading ? (
              <LoadingSpinner />
            ) : (
              <Table
                striped
                bordered
                hover
                className="bg-purple-100 text-dark custom-table"
              >
                <thead>
                  <tr>
                    <th>شناسه</th>
                    <th className="text-center">نام</th>
                    <th className="text-center">وضعیت</th>
                    <th className="text-center">عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {tags.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center text-muted py-4">
                        برچسبی یافت نشد.
                      </td>
                    </tr>
                  ) : (
                    tags.map((tag, index) => (
                      <tr key={tag._id}>
                        <td>{index + 1}</td>
                        <td className="text-center align-middle">{tag.name}</td>
                        <td className="text-center align-middle">
                          {tag.isActive ? (
                            <span >فعال</span>
                          ) : (
                            <span className="text-danger">غیرفعال</span>
                          )}
                        </td>
                        <td className="text-center align-middle">
                          <div className="btn-group-inline">
                            <Link
                              href={`/admin/tags/edit/${tag._id}`}
                              className="btn-custom-edit"
                            >
                              <AiOutlineEdit /> ویرایش
                            </Link>
                            <button
                              onClick={() => handleDelete(tag._id)}
                              className="btn-custom-delete"
                            >
                              <AiOutlineDelete /> حذف
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            )}
          </main>
        </Col>
      </Row>
    </Container>
=======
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
>>>>>>> main
  );
};

export default Tags;
