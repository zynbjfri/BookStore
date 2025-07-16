"use client";

import GeneralError from "@/app/components/ui/GeneralError";
import Header from "@/app/components/ui/Header";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import Sidebar from "@/app/components/ui/Sidebar";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Col,
  Container,
  Row,
  Table,
  Modal,
  Button,
} from "react-bootstrap";
import { AiOutlineDelete } from "react-icons/ai";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  // مدال جزئیات
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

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

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setUsers(users.filter((user) => user._id !== id));
    } catch {
      setError("مشکلی در حذف کاربر پیش آمد");
    }
  };

  const handleToggleRole = async (id) => {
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

  const handleShowDetails = (user) => {
    setSelectedUser(user);
    setShowDetailsModal(true);
  };

  const handleCloseModal = () => {
    setSelectedUser(null);
    setShowDetailsModal(false);
  };

  return (
    <>
      <h4 className="my-4">مدیریت کاربران</h4>

<<<<<<< HEAD
            {successMessage && (
              <Alert variant="success" dismissible>
                {successMessage}
              </Alert>
            )}
            {error && <GeneralError error={error} />}
            {loading ? (
              <LoadingSpinner />
            ) : (
              <>
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>ردیف</th>
                      <th>نام</th>
                      <th>نام کاربری</th>
                      <th>موبایل</th>
                      <th>ایمیل</th>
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

                        <td>
                          <div
                            className={`rounded w-75 mx-auto text-center fw-bold ${
                              user.role === "admin"
                                ? "text-purple"
                                : "text-dark"
                            }`}
                          >
                            {user.role === "admin" ? "ادمین" : "کاربر عادی"}
                          </div>
                        </td>

                        <td>
                          <div className="btn-group-inline d-flex gap-2 justify-content-center">
                          <button
                              className="btn-custom-file"
                              onClick={() => handleShowDetails(user)}
                            >
                              مشاهده جزئیات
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
                              onClick={() => handleDelete(user._id)}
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
              </>
            )}
          </main>
        </Col>
      </Row>

      {/* مدال جزئیات کاربر */}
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
                  <td>
                    {new Date(selectedUser.createdAt).toLocaleDateString(
                      "fa-IR",
                      {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      }
                    )}
                  </td>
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
    </Container>
=======
      {successMessage && (
        <Alert variant="success" dismissible>
          {successMessage}
        </Alert>
      )}
      {error && <GeneralError error={error} />}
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
                <td>
                  {new Date(user.createdAt).toLocaleDateString("fa-IR", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </td>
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
                      className="btn-custom-edit"
                      onClick={() => handleToggleRole(user._id)}
                    >
                      {user.role === "admin"
                        ? "تبدیل به کاربر"
                        : "تبدیل به ادمین"}
                    </button>
                    <button
                      onClick={() => handleDelete(user._id)}
                      className="btn-custom-delete"
                    >
                      <AiOutlineDelete />
                      حذف
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
>>>>>>> main
  );
};

export default Users;
