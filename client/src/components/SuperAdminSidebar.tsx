import { cn } from "@/lib/utils";
import {
  Users,
  FileBarChart,
  Settings,
  HelpCircle,
} from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/hooks/useLanguage";
import { Dispatch, SetStateAction } from "react";
import type { SuperAdminSection } from "@/types/superadmin";

interface SuperAdminSidebarProps {
  activeSection: SuperAdminSection;
  onSectionChange: Dispatch<SetStateAction<SuperAdminSection>>;
  isOpen: boolean;
  onClose: () => void;
}

export default function SuperAdminSidebar({
  activeSection,
  onSectionChange,
  isOpen,
  onClose,
}: SuperAdminSidebarProps) {
  const { theme } = useTheme();
  const { t } = useLanguage();

  const navItems = [
    {
      id: "adminManagement" as SuperAdminSection,
      label: t("Admin Management") || "Admin Management",
      icon: Users,
    },
  ];

  const handleItemClick = (sectionId: SuperAdminSection) => {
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
                      ? "bg-[#00D4FF]/20 text-[#302A36] border border-[#00D4FF]/30 shadow-md"
                      : "bg-[#00D4FF]/20 text-[#23FFFF] border border-[#00D4FF]/30"
                    : theme === "light"
                      ? "hover:bg-[#302A36]/10 text-[#302A36] hover:shadow-sm"
                      : "hover:bg-gray-800/50 text-white"
                )}
              >
                <Icon
                  className={cn(
                  "h-5 w-5 transition-colors duration-200",
                  isActive
                    ? theme === "light" ? "text-[#302A36]" : "text-[#00D4FF]"
                    : theme === "light" ? "text-[#302A36]" : "text-[#23FFFF]"
                )}
                />
                <span
                 className={cn(
                  "text-lg font-semi-bold transition-colors duration-200",
                  isActive
                    ? theme === "light" ? "text-[#302A36]" : "text-[#00D4FF]"
                    : theme === "light" ? "text-[#302A36]" : "text-[#FFFFFF]"
                )}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

       
      </nav>
    </aside>
  );
}
