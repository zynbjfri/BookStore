"use client";
import React, { useEffect, useState } from "react";
import { Col, Row, Card } from "react-bootstrap";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import moment from "moment-jalaali";

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // لیست ماه‌های شمسی
  const persianMonths = [
    "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
    "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
  ];

  // تبدیل لیست کاربران به تعداد کاربران ثبت‌نام‌شده در هر ماه شمسی
  const getMonthlyUserCounts = (usersList) => {
    const counts = new Array(12).fill(0);
    usersList.forEach((user) => {
      const date = moment(user.createdAt);
      const jMonth = date.jMonth(); // مقدار بین 0 تا 11
      counts[jMonth]++;
    });
    return counts;
  };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch("/api/users");
        if (!res.ok) throw new Error("Failed to fetch users");
        const data = await res.json();
        setUsers(data);
      } catch (error) {
        console.error("خطا در دریافت کاربران:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const totalUsers = users.length;
  const monthlyUserCounts = getMonthlyUserCounts(users);

  const usersChartOptions = {
    title: { text: "کاربران جدید ماهانه" },
    xAxis: { categories: persianMonths },
    yAxis: { title: { text: "تعداد کاربران" } },
    series: [{ name: "کاربران", data: monthlyUserCounts }],
    credits: { enabled: false },
  };

  const ordersChartOptions = {
    chart: { type: "column" },
    title: { text: "وضعیت سفارش‌ها" },
    xAxis: { categories: ["انجام‌شده", "در انتظار", "لغوشده"] },
    yAxis: { title: { text: "تعداد فروش" } },
    series: [{ name: "سفارش‌ها", data: [120, 30, 10] }],
    credits: { enabled: false },
  };

  const salesCountYearChartOptions = {
    title: { text: "تعداد فروش سالانه" },
    xAxis: { categories: persianMonths },
    yAxis: { title: { text: "تعداد سفارش‌ها" } },
    series: [{ name: "تعداد سفارش", data: [45, 60, 55, 70, 80, 65, 90, 100, 95, 85, 75, 110] }],
    credits: { enabled: false },
  };

  return (
    <div className="content p-4">
      <h5>به پنل ادمین خوش آمدید</h5>

      {loading ? (
        <p>در حال بارگذاری اطلاعات...</p>
      ) : (
        <>
          <Row className="my-4">
            <Col md={4}>
              <Card className="p-3 text-center">
                <h6>👤 مجموع کاربران</h6>
                <h4>{totalUsers}</h4>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="p-3 text-center">
                <h6>💰 فروش امروز</h6>
                <h4>5,400,000 تومان</h4>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="p-3 text-center">
                <h6>📦 سفارشات باز</h6>
                <h4>34</h4>
              </Card>
            </Col>
          </Row>

          <Row className="mb-4">
            <Col md={6}>
              <HighchartsReact highcharts={Highcharts} options={usersChartOptions} />
            </Col>
            <Col md={6}>
              <HighchartsReact highcharts={Highcharts} options={ordersChartOptions} />
            </Col>
          </Row>

          <Row className="my-4">
            <Col md={4}>
              <Card className="p-3 text-center">
                <h6>🛒 تعداد فروش امروز</h6>
                <h4>25 سفارش</h4>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="p-3 text-center">
                <h6>📅 تعداد فروش ماه جاری</h6>
                <h4>340 سفارش</h4>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="p-3 text-center">
                <h6>📆 تعداد فروش سال جاری</h6>
                <h4>3,240 سفارش</h4>
              </Card>
            </Col>
          </Row>

          <Row className="mb-4">
            <Col md={12}>
              <HighchartsReact highcharts={Highcharts} options={salesCountYearChartOptions} />
            </Col>
          </Row>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
