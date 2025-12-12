import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import React from "react";
import logoImage from "@/assests/images/Qubic-Symbol-White.png";
import { useTheme } from "@/hooks/useTheme";
import { Sun, Moon, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

interface SuperAdminHeaderProps {
  onMenuClick: () => void;
}

export default function SuperAdminHeader({ onMenuClick }: SuperAdminHeaderProps) {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";

  const { logout } = useAuth();

  const handleLogout = () => {
    logout(); 
    navigate("/login");
  };

  return (
    <header
      className={
        isLight
          ? "bg-[#FEF8E8] backdrop-blur-md border-b border-[#302A36]/20 fixed w-full top-0 z-40"
          : "bg-[#302A36] backdrop-blur-md border-b border-[#00D4FF]/20 fixed w-full top-0 z-40"
      }
    >
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8">
            <img
              src={logoImage}
              alt="Logo"
              style={isLight ? { filter: "brightness(0)" } : {}}
            />
          </div>
          <h1
            className={cn(
              "text-lg md:text-xl font-heading transition-colors duration-200 font-semibold",
              isLight ? "text-[#302A36]" : "text-white"
            )}
          >
            Super Admin Dashboard
          </h1>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:border-[#23FFFF] border border-transparent"
          >
            {isLight ? (
              <Moon className="h-5 w-5 text-[#302A36]" />
            ) : (
              <Sun className="h-5 w-5 text-[#23FFFF]" />
            )}
          </button>

          <Button
            onClick={handleLogout}
            className={cn(
              "font-heading flex items-center space-x-2 px-3 py-2 rounded-xl shadow-lg transition-all duration-300",
              isLight
                ? "text-[#302A36] bg-[#e6e0d0]"
                : "text-white bg-gradient-to-r from-[#302A36] via-[#6e7d49] to-[#23FFFF]"
            )}
          >
            <LogOut className="w-4 h-4" /> Logout
          </Button>
        </div>
      </div>
    </header>
  );
}
