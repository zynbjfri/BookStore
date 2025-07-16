"use client";
import { useEffect, useState } from "react";
import GeneralError from "@/app/components/ui/GeneralError";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import Sidebar from "@/app/components/ui/Sidebar";
import Header from "@/app/components/ui/Header";
import Link from "next/link";
import { Container, Row, Col, Table } from "react-bootstrap";
import { AiOutlineDelete, AiOutlineEdit, AiOutlinePlus } from "react-icons/ai";

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState("");

  // دریافت دسته‌بندی‌ها
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/categories");
        if (!res.ok) throw new Error("خطا در دریافت دسته‌بندی‌ها");
        const data = await res.json();
        data.sort((a, b) => a.name.localeCompare(b.name));
        setCategories(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  // حذف دسته‌بندی
  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("خطا در حذف دسته‌بندی");
      setCategories(categories.filter((c) => c._id !== id));
      setSuccess("دسته‌بندی حذف شد.");
    } catch (err) {
      setError(err.message);
    }
  };

  // پاک کردن پیام موفقیت پس از ۳ ثانیه
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  return (
    <Container fluid>
      <Row className="vh-100">
        <Col md={3} className="p-0">
          <Sidebar />
        </Col>
        <Col md={9}>
          <Header />
          <main className="p-4">
            <div className="d-flex justify-content-between align-items-center m-3">
              <h4 className="my-4">مدیریت دسته‌بندی‌ها</h4>
              <Link href="/admin/categories/add" className="btn-custom-add">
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
                  {categories.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center py-4 text-muted">
                        دسته‌بندی‌ای وجود ندارد.
                      </td>
                    </tr>
                  ) : (
                    categories.map((category, index) => (
                      <tr key={category._id}>
                        <td>{index + 1}</td>
                        <td className="text-center">{category.name}</td>
                        <td className="text-center">
                          {category.isActive ? (
                            <span >فعال</span>
                          ) : (
                            <span className="text-danger">غیرفعال</span>
                          )}
                        </td>
                        <td className="text-center">
                          <div className="btn-group-inline">
                            <Link
                              href={`/admin/categories/edit/${category._id}`}
                              className="btn-custom-edit"
                            >
                              <AiOutlineEdit /> ویرایش
                            </Link>
                            <button
                              onClick={() => handleDelete(category._id)}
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
  );
};

export default Categories;
