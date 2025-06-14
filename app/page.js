"use client";
import React from "react";
import LogoutButton from "./components/ui/auth/LogoutButton";
import RoleBasedDashboardLink from "./components/ui/auth/RoleBasedDashboardLink";

const Home = () => {

  return (
    <div>
      <h1> Hello Home</h1>
      <RoleBasedDashboardLink />
      <LogoutButton />
    </div>
  );
};

export default Home;
