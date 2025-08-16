"use client";
import React, { useEffect, useState } from "react";
import { Row, Col, Card } from "react-bootstrap";
import moment from "moment-jalaali";
import ChartSection from "../components/ui/ChartSection";

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const [audiobooks, setAudiobooks] = useState([]);
  const [loading, setLoading] = useState(true);

  const persianMonths = [
    "فروردین","اردیبهشت","خرداد","تیر","مرداد","شهریور",
    "مهر","آبان","آذر","دی","بهمن","اسفند"
  ];

  const getMonthlyCounts = (list) => {
    const counts = new Array(12).fill(0);
    list.forEach(item => {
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

        const productsRes = await fetch("/api/products");
        const productsData = await productsRes.json();
        setBooks(productsData);
        setAudiobooks(productsData.filter(p => p.fileType === "mp3" || p.fileType === "wav"));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const monthlyUserCounts = getMonthlyCounts(users);
  const monthlyBookCounts = getMonthlyCounts(books);

  if (loading) return <p>در حال بارگذاری اطلاعات...</p>;

  return (
    <div className="content p-4">
      <h5>به پنل ادمین خوش آمدید</h5>

      <Row className="my-4">
        <Col md={4}>
          <Card className="p-3 text-center">
            <h6>👤 مجموع کاربران</h6>
            <h4>{users.length}</h4>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="p-3 text-center">
            <h6>📚 مجموع کتاب‌ها</h6>
            <h4>{books.length}</h4>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="p-3 text-center">
            <h6>🎧 مجموع کتاب‌های صوتی</h6>
            <h4>{audiobooks.length}</h4>
          </Card>
        </Col>
      </Row>
      <ChartSection monthlyUserCounts={monthlyUserCounts} monthlyBookCounts={monthlyBookCounts} />
    </div>
  );
};

export default AdminDashboard;
