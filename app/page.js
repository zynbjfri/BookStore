"use client";
import React from "react";
import LogoutButton from "./components/ui/auth/LogoutButton";
import RoleBasedDashboardLink from "./components/ui/auth/RoleBasedDashboardLink";

const Home = () => {
  return (
    <div>
      <h1 className=" text-center text-secondary mt-4">کتابکده</h1>
      <RoleBasedDashboardLink />
      <LogoutButton />
    </div>
  );

};

export default Home;
