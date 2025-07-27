"use client";
import Image from "next/image";
import React from "react";
import RecentBooks from "./components/home/RecentBooks";
import DiscountedProducts from "./components/home/discountedProducts";

const Home = () => {
  return (
    <div>
      <section className="banner">
        <Image
          src="/banner.svg"
          alt="Banner"
          fill
          style={{ objectFit: "cover" }}
        />
      </section>

      <section className="container-xxl my-4">
        <RecentBooks />{" "}
      </section>
      <section className="container-xxl my-4">
        <DiscountedProducts />
      </section>
      <section className="container-xxl my-4">
        <p>نظرات کاربران....</p>
      </section>
    </div>
  );
};

export default Home;
