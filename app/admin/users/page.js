"use client";
import GeneralError from "@/app/components/ui/GeneralError";
import Header from "@/app/components/ui/Header";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import Sidebar from "@/app/components/ui/Sidebar";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { Alert, Col, Container, Row, Table } from "react-bootstrap";
import { AiOutlineDelete, AiOutlineEdit, AiOutlineUser } from "react-icons/ai";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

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

  return (
    <Container fluid>
      <Row>
        <Col md={3} className="vh-100">
          <Sidebar />
        </Col>
        <Col md={9}>
          <Header />
          <main className="p-4">
            <h4 className="my-4">مدیریت کاربران</h4>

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
                <Table striped bordered hover>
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
                          {new Date(user.createdAt).toLocaleDateString(
                            "fa-IR",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            }
                          )}
                        </td>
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
              </>
            )}
          </main>
        </Col>
      </Row>
    </Container>
  );
};

export default Users;
