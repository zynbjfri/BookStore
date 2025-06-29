"use client";
import React from "react";
import { Col, Container, Row, Card } from "react-bootstrap";
import Sidebar from "../components/ui/Sidebar";
import Header from "../components/ui/Header";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";

const AdminDashboard = () => {
  const usersChartOptions = {
    title: { text: "کاربران جدید ماهانه" },
    xAxis: {
      categories: [
        "فروردین",
        "اردیبهشت",
        "خرداد",
        "تیر",
        "مرداد",
        "شهریور",
        "مهر",
        "آبان",
        "آذر",
        "دی",
        "بهمن",
        "اسفند",
      ],
    },
    yAxis: {
      title: { text: "تعداد کاربران" },
    },
    series: [
      {
        name: "کاربران",
        data: [10, 25, 30, 50, 40, 35, 5, 60, 55, 30, 20, 75],
      },
    ],
    credits: { enabled: false },
  };
  const salesCountYearChartOptions = {
    title: { text: "تعداد فروش سالانه" },
    xAxis: {
      categories: [
        "فروردین",
        "اردیبهشت",
        "خرداد",
        "تیر",
        "مرداد",
        "شهریور",
        "مهر",
        "آبان",
        "آذر",
        "دی",
        "بهمن",
        "اسفند",
      ],
    },
    yAxis: {
      title: { text: "تعداد سفارش‌ها" },
    },
    series: [
      {
        name: "تعداد سفارش",
        data: [45, 60, 55, 70, 80, 65, 90, 100, 95, 85, 75, 110],
      },
    ],
    credits: { enabled: false },
  };

  const ordersChartOptions = {
    chart: { type: "column" },
    title: { text: "وضعیت سفارش‌ها" },
    xAxis: { categories: ["انجام‌شده", "در انتظار", "لغوشده"] },
    yAxis: {
      title: { text: "تعداد فروش" }, 
    },
    series: [
      {
        name: "سفارش‌ها",
        data: [120, 30, 10],
      },
    ],
    credits: { enabled: false },
  };

  return (
    <Container fluid>
      <Row className="vh-100">
        <Col md={3} className="p-0">
          <Sidebar />
        </Col>
        <Col md={9}>
          <Header />
          <main className="content p-4">
            <h5>به پنل ادمین خوش آمدید</h5>

            <Row className="my-4">
              <Col md={4}>
                <Card className="p-3 text-center">
                  <h6>👤 مجموع کاربران</h6>
                  <h4>1500</h4>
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
                <HighchartsReact
                  highcharts={Highcharts}
                  options={usersChartOptions}
                />
              </Col>
              <Col md={6}>
                <HighchartsReact
                  highcharts={Highcharts}
                  options={ordersChartOptions}
                />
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
                <HighchartsReact
                  highcharts={Highcharts}
                  options={salesCountYearChartOptions}
                />
              </Col>
            </Row>
          </main>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminDashboard;
