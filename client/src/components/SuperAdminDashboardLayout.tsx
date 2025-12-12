import { ReactNode, useState } from "react";
import SuperAdminHeader from "../components/SuperAdminHeader";
import SuperAdminSidebar from "../components/SuperAdminSidebar";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";
import type { SuperAdminSection } from "@/types/superadmin";
import AdminManagement from "../components/AdminManagement";

interface LayoutProps {
  children?: ReactNode;
}

export default function SuperAdminDashboardLayout({ children }: LayoutProps) {
  const [activeSection, setActiveSection] = useState<SuperAdminSection>("adminManagement");
  const { theme } = useTheme();

  const renderContent = () => {
    switch (activeSection) {
      case "adminManagement":
        return <AdminManagement />;
      default:
        return <AdminManagement />;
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
      <SuperAdminHeader onMenuClick={() => {}} />

      <div className="flex pt-16 min-h-screen">
        {/* Sidebar */}
        <div className="hidden md:block">
          <SuperAdminSidebar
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
