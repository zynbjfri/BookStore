"use client";
import React, { useEffect, useState } from "react";
import { Alert, Table, Modal, Button } from "react-bootstrap";
import { AiOutlineDelete } from "react-icons/ai";
import GeneralError from "@/app/components/ui/GeneralError";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";

// فرمت تاریخ به شمسی
const formatPersianDate = (date) =>
  new Date(date).toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

const Users = () => {
  // وضعیت‌های مورد نیاز
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  // وضعیت مدال جزئیات
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // وضعیت مدال حذف
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  // دریافت کاربران از سرور در بارگذاری اولیه
  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const response = await fetch("/api/users");
        if (!response.ok) throw new Error("مشکل در دریافت اطلاعات کاربران");
        const data = await response.json();
        setUsers(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  // باز کردن مودال حذف
  const confirmDelete = (user) => {
    setUserToDelete(user);
    setShowDeleteModal(true);
  };

  // حذف کاربر پس از تایید
  const handleDelete = async () => {
    if (!userToDelete) return;
    setError(null);
    setSuccessMessage("");
    try {
      const res = await fetch(`/api/users/${userToDelete._id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      setUsers(users.filter((user) => user._id !== userToDelete._id));
      setSuccessMessage("کاربر با موفقیت حذف شد");
    } catch {
      setError("مشکلی در حذف کاربر پیش آمد");
    } finally {
      setShowDeleteModal(false);
      setUserToDelete(null);
    }
  };

  // تغییر نقش کاربر بین ادمین و کاربر
  const handleToggleRole = async (id) => {
    setError(null);
    setSuccessMessage("");
    try {
      const user = users.find((u) => u._id === id);
      if (!user) return;

      const newRole = user.role === "admin" ? "user" : "admin";

      const res = await fetch(`/api/users/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ role: newRole }),
      });

      if (!res.ok) throw new Error();

      setUsers((prev) =>
        prev.map((u) => (u._id === id ? { ...u, role: newRole } : u))
      );

      setSuccessMessage("نقش کاربر با موفقیت تغییر کرد");
      setTimeout(() => setSuccessMessage(""), 2000);
    } catch {
      setError("مشکلی در بروزرسانی نقش کاربر پیش آمد");
    }
  };

  // باز کردن مدال نمایش جزئیات
  const handleShowDetails = (user) => {
    setSelectedUser(user);
    setShowDetailsModal(true);
  };

  // بستن مدال جزئیات
  const handleCloseModal = () => {
    setSelectedUser(null);
    setShowDetailsModal(false);
  };

  return (
    <>
      <h4 className="my-4">مدیریت کاربران</h4>

      {/* نمایش پیام موفقیت یا خطا */}
      {successMessage && (
        <Alert
          variant="success"
          dismissible
          onClose={() => setSuccessMessage("")}
        >
          {successMessage}
        </Alert>
      )}
      {error && <GeneralError error={error} />}

      {/* نمایش جدول یا اسپینر */}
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
          <thead>
            <tr>
              <th>شناسه</th>
              <th>نام</th>
              <th>نام کاربری</th>
              <th>موبایل</th>
              <th>ایمیل</th>
              <th>تاریخ ثبت‌نام</th>
              <th>نقش</th>
              <th>عملیات</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, index) => (
              <tr key={user._id}>
                <td>{index + 1}</td>
                <td>{`${user.firstname} ${user.lastname}`}</td>
                <td>{user.username}</td>
                <td>{user.phoneNumber}</td>
                <td>{user.email}</td>
                <td>{formatPersianDate(user.createdAt)}</td>
                <td>
                  <div
                    className={`rounded w-75 mx-auto text-center fw-bold ${
                      user.role === "admin" ? "text-purple" : "text-dark"
                    }`}
                  >
                    {user.role === "admin" ? "ادمین" : "کاربر عادی"}
                  </div>
                </td>
                <td>
                  <div className="btn-group-inline">
                    <button
                      className="btn-custom-file"
                      onClick={() => handleShowDetails(user)}
                    >
                      جزئیات
                    </button>
                    <button
                      className="btn-custom-edit"
                      onClick={() => handleToggleRole(user._id)}
                    >
                      {user.role === "admin"
                        ? "تبدیل به کاربر"
                        : "تبدیل به ادمین"}
                    </button>

                    <button
                      className="btn-custom-delete"
                      onClick={() => confirmDelete(user)}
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

      {/* مدال نمایش جزئیات کاربر */}
      <Modal show={showDetailsModal} onHide={handleCloseModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>جزئیات کاربر</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedUser ? (
            <table className="table table-bordered text-center">
              <tbody>
                <tr>
                  <th>نام</th>
                  <td>{`${selectedUser.firstname} ${selectedUser.lastname}`}</td>
                </tr>
                <tr>
                  <th>نام کاربری</th>
                  <td>{selectedUser.username}</td>
                </tr>
                <tr>
                  <th>موبایل</th>
                  <td>{selectedUser.phoneNumber}</td>
                </tr>
                <tr>
                  <th>ایمیل</th>
                  <td>{selectedUser.email}</td>
                </tr>
                <tr>
                  <th>تاریخ ثبت‌نام</th>
                  <td>{formatPersianDate(selectedUser.createdAt)}</td>
                </tr>
                <tr>
                  <th>نقش</th>
                  <td>
                    {selectedUser.role === "admin" ? "ادمین" : "کاربر عادی"}
                  </td>
                </tr>
                <tr>
                  <th>شناسه</th>
                  <td>{selectedUser._id}</td>
                </tr>
              </tbody>
            </table>
          ) : (
            <p>اطلاعاتی برای نمایش وجود ندارد.</p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            بستن
          </Button>
        </Modal.Footer>
      </Modal>

      {/* مودال تایید حذف */}
      <Modal
        show={showDeleteModal}
        onHide={() => setShowDeleteModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>تأیید حذف کاربر</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          آیا از حذف کاربر{" "}
          <strong>
            {userToDelete ? `${userToDelete.firstname} ${userToDelete.lastname}` : ""}
          </strong>{" "}
          مطمئن هستید؟
        </Modal.Body>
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

export default Users;
