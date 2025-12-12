import { cn } from "@/lib/utils";
import {
  ClipboardList,
  FileText,
  Coins,
  Users,
  FileBarChart,
  Settings,
  HelpCircle,
} from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/hooks/useLanguage";
import { Dispatch, SetStateAction } from "react";

export type AdminSection =
  | "adminManagement"
  | "ambassadorManagement"
  | "contributionTypes"
  | "reviewQueue"
  | "pointAllocation"
  | "userManagement"
  | "reports"
  | "help"
  

interface AdminSidebarProps {
  activeSection: AdminSection;
  onSectionChange: Dispatch<SetStateAction<AdminSection>>;
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminSidebar({
  activeSection,
  onSectionChange,
  isOpen,
  onClose,
}: AdminSidebarProps) {
  const { theme } = useTheme();
  const { t } = useLanguage();

  const navItems = [
    { id: "adminManagement" as AdminSection, label: t("Community lead Management") || "Community lead Management", icon: Users },
    { id: "ambassadorManagement" as AdminSection, label: t("Ambassador Management") || "Ambassador Management", icon: Users },
    { id: "contributionTypes" as AdminSection, label: t("Contribution Types") || "Contribution Types", icon: FileText },
    { id: "reviewQueue" as AdminSection, label: t("Review Queue") || "Review Queue", icon: ClipboardList },
    { id: "pointAllocation" as AdminSection, label: t("Point Allocation") || "Point Allocation", icon: Coins },
    // { id: "userManagement" as AdminSection, label: t("User Management") || "User Management", icon: Users },
    { id: "reports" as AdminSection, label: t("Reports") || "Reports & Analytics", icon: FileBarChart },
  ];

  const bottomItems = [
    { id: "help" as AdminSection, label: t("help") || "Help", icon: HelpCircle },
  ];

  const handleItemClick = (sectionId: AdminSection) => {
    onSectionChange(sectionId);
  };

  return (
    <aside
      className={cn(
        "w-64 h-full",
        theme === "light"
          ? "bg-[#FEF8E8] text-[#302A36] border-r border-[#302A36]/20"
          : "bg-[#302A36] text-white border-r border-[#00D4FF]/20"
      )}
    >
      <nav className="p-6 space-y-4">
        {/* Main Navigation */}
        <div className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={cn(
                  "w-full flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 text-left transform hover:scale-[1.02] font-heading",
                  isActive
                    ? theme === "light"
                      ? "bg-[#302A36]/10 text-[#302A36] border border-[#302A36]/20 shadow-sm"
                      : "bg-[#00D4FF]/20 text-[#00D4FF] border border-[#00D4FF]/30"
                    : theme === "light"
                      ? "hover:bg-[#302A36]/10 text-[#302A36] hover:shadow-sm"
                      : "hover:bg-gray-800/50 text-white"
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5 transition-colors duration-200",
                    isActive
                      ? theme === "light"
                        ? "text-[#302A36]"
                        : "text-[#00D4FF]"
                      : theme === "light"
                        ? "text-[#302A36]"
                        : "text-[#23FFFF]"
                  )}
                />
                <span
                  className={cn(
                    "text-lg font-medium transition-colors duration-200",
                    isActive
                      ? theme === "light"
                        ? "text-[#302A36]"
                        : "text-[#00D4FF]"
                      : theme === "light"
                        ? "text-[#302A36]"
                        : "text-[#FFFFFF]"
                  )}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom Section */}
        <div
          className={cn(
            "pt-4 border-t",
            theme === "light" ? "border-[#302A36]/20" : "border-gray-700"
          )}
        >
          <div className="space-y-2">
            {bottomItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item.id)}
                  className={cn(
                    "w-full flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 text-left transform hover:scale-[1.02] font-heading",
                    theme === "light"
                      ? "hover:bg-[#302A36]/10 text-[#302A36] hover:shadow-sm"
                      : "hover:bg-gray-800/50 text-white"
                  )}
                >
                  <Icon className={cn(
                    "h-5 w-5 transition-colors duration-200",
                    theme === "light" ? "text-[#302A36]" : "text-[#23FFFF]"
                  )} />
                  <span className={cn(
                    "text-lg font-semi-bold transition-colors duration-200",
                    theme === "light" ? "text-[#302A36]" : "text-[#FFFFFF]"
                  )}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </aside>
  );
}
