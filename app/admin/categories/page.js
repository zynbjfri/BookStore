"use client";
import GeneralError from "@/app/components/ui/GeneralError";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { Table, Modal, Button } from "react-bootstrap";
import { AiOutlineDelete, AiOutlineEdit, AiOutlinePlus } from "react-icons/ai";

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState("");

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  // دریافت دسته‌بندی‌ها
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/categories");
        if (!res.ok)
          throw new Error(" مشکلی در دریافت دسته بندی ها پیش امده است");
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

  // باز کردن مودال حذف
  const confirmDelete = (id) => {
    setCategoryToDelete(id);
    setShowDeleteModal(true);
  };

  // حذف دسته‌بندی
  const handleDelete = async () => {
    if (!categoryToDelete) return;
    try {
      const res = await fetch(`/api/categories/${categoryToDelete}`, { method: "DELETE" });
      if (!res.ok) throw new Error("خطا در حذف دسته‌بندی");
      setCategories(categories.filter((c) => c._id !== categoryToDelete));
      setSuccess("دسته‌بندی حذف شد.");
    } catch (err) {
      setError(err.message);
    } finally {
      setShowDeleteModal(false);
      setCategoryToDelete(null);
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
    <>
      <div className="d-flex justify-content-between align-items-center m-3">
        <h4 className="my-4">مدیریت دسته بندی ها</h4>

        <Link href="categories/add" className="btn-custom-add">
          <AiOutlinePlus />
          افزودن
        </Link>
      </div>

      {error && <GeneralError error={error} />}
      {success && <p className="text-success text-center">{success}</p>}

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
              {categories.map((category, index) => {
                return (
                  <tr key={index} className="text-center">
                    <td>{index + 1}</td>
                    <td className="text-center align-middle">
                      {category.name}
                    </td>
                    <td className="text-center align-middle">
                      {category.isActive ? (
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
                          href={`/admin/categories/edit/${category._id}`}
                          className="btn-custom-edit"
                        >
                          <AiOutlineEdit />
                          ویرایش
                        </Link>
                        <button
                          onClick={() => confirmDelete(category._id)}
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

      {/* Modal حذف */}
      <Modal
        show={showDeleteModal}
        onHide={() => setShowDeleteModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>تأیید حذف</Modal.Title>
        </Modal.Header>
        <Modal.Body>آیا از حذف این دسته‌بندی مطمئن هستید؟</Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            انصراف
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            حذف
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default Categories;
