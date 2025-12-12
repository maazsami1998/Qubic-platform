import { useState } from "react";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";
import ReviewQueue from "./ReviewQueue";
import ContributionDetails from "./ContributionDetails";
import PointAllocation from "./PointAllocation";
import UserManagement from "./UserManagement";
import Reports from "./Reports";
import Settings from "./Settings";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";
import type { AdminSection } from "@/types/admin";
import ContributionTypes from "./ContributionTypes";
import AmbassadorManagement from "./AmbassadorManagement";
import AdminManagement from "./AdminManagement";
import AdminHelpRequests from "./AdminHelpRequests";

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const [activeSection, setActiveSection] = useState<AdminSection>("adminManagement");
  const { theme } = useTheme();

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
    <div
      className={cn(
        "min-h-screen transition-colors duration-200",
        theme === "light"
            ? "bg-[#FEF8E8] text-[#302A36]"
            : "bg-[#302A36] text-white"
      )}
    >
      <AdminHeader onMenuClick={() => {}} />

      <div className="flex pt-16 min-h-screen">
        {/* Sidebar - Hidden on mobile */}
        <div className="hidden md:block">
          <AdminSidebar
            activeSection={activeSection}
            onSectionChange={setActiveSection}
            isOpen={true}
            onClose={() => {}}
          />
        </div>

        <main className="flex-1 p-3 md:p-6 space-y-4 md:space-y-6 overflow-x-hidden">
          <div className="max-w-full">{renderContent()}</div>
        </main>
      </div>
    </div>
  );
}
