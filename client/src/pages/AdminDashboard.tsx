import { useState } from "react";
import ReviewQueue from "../components/ReviewQueue";
import ContributionDetails from "../components/ContributionDetails";
import PointAllocation from "../components/PointAllocation";
import UserManagement from "../components/UserManagement";
import Reports from "../components/Reports";
import Settings from "../components/Settings";
import { AdminSection } from "@/types/admin";
import ContributionTypes from "@/components/ContributionTypes";
import AmbassadorManagement from "@/components/AmbassadorManagement";
import AdminManagement from "@/components/AdminManagement";
import AdminHelpRequests from "@/components/AdminHelpRequests";

export default function AdminDashboard() {
  const [activeSection, setActiveSection] = useState<AdminSection>("reviewQueue");

  const renderContent = () => {
    switch (activeSection) {
      case "adminManagement":
        return <AdminManagement />;
      case "ambassadorManagement":
        return <AmbassadorManagement />;
      case "contributionTypes":
        return <ContributionTypes />;
      case "reviewQueue":
        return <ReviewQueue />;
      case "pointAllocation":
        return <PointAllocation />;
      case "userManagement":
        return <UserManagement />;
      case "reports":
        return <Reports />;
      case "help":
        return <AdminHelpRequests />;
      default:
        return <AmbassadorManagement />;
    }
  };

  return (
    <div className="w-full">
      {renderContent()}
    </div>
  );
}
