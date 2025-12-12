import { useState } from "react";
import type { SuperAdminSection } from "@/types/superadmin";
import AdminManagement from "../components/AdminManagement";

export default function SuperAdminDashboard() {
  const [activeSection, setActiveSection] = useState<SuperAdminSection>("adminManagement");

  const renderContent = () => {
    switch (activeSection) {
      case "adminManagement":
      default:
        return <AdminManagement />;
    }
  };

  return <div className="w-full">{renderContent()}</div>;
}
