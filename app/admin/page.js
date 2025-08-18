"use client";
import React, { useEffect, useState } from "react";
import moment from "moment-jalaali";
import ChartSection from "../components/ui/ChartSection";

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [normalUsers, setNormalUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const [audiobooks, setAudiobooks] = useState([]);
  const [loading, setLoading] = useState(true);

  const getMonthlyCounts = (list) => {
    const counts = new Array(12).fill(0);
    list.forEach((item) => {
      if (!item.createdAt) return;
      counts[moment(item.createdAt).jMonth()]++;
    });
    return counts;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const usersRes = await fetch("/api/users");
        const usersData = await usersRes.json();
        setUsers(usersData);
        setNormalUsers(usersData.filter((user) => user.role === "user")); // فقط کاربران عادی

        const productsRes = await fetch("/api/products");
        const productsData = await productsRes.json();
        setBooks(productsData);
        setAudiobooks(
          productsData.filter(
            (p) => p.fileType === "mp3" || p.fileType === "wav"
          )
        );
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const monthlyUserCounts = getMonthlyCounts(normalUsers); // فقط کاربران عادی
  const monthlyBookCounts = getMonthlyCounts(books);

  if (loading) return <p>در حال بارگذاری اطلاعات...</p>;

  return (
    <div className="admin-container">
      <h5 className="content-header-title">به پنل ادمین خوش آمدید</h5>

      <div className="admin-row">
        <div className="admin-card">
          <h6>📚 مجموع کتاب‌ها</h6>
          <h4>{books.length}</h4>
        </div>
        <div className="admin-card">
          <h6>🎧 مجموع کتاب‌های صوتی</h6>
          <h4>{audiobooks.length}</h4>
        </div>
        <div className="admin-card">
          <h6>👤 مجموع کاربران</h6>
          <h4>{normalUsers.length}</h4>
        </div>
      </div>

      <ChartSection
        monthlyUserCounts={monthlyUserCounts}
        monthlyBookCounts={monthlyBookCounts}
      />
    </div>
  );
};

export default AdminDashboard;
