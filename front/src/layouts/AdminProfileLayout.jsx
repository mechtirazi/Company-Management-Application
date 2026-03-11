import React from "react";
import { Outlet } from "react-router-dom";
import MainLayout from "../layouts/MainLayout/MainLayout";

export default function AdminProfileLayout({ children }) {
  return (
    <MainLayout>
      {children || <Outlet />}
    </MainLayout>
  );
}
