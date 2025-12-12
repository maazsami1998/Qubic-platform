import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import React from "react";
import logoImage from "@/assests/images/Qubic-Symbol-White.png";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/hooks/useLanguage";
import { Sun, Moon, Menu, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import LanguageSelector from "./LanguageSelector";
import MobileMenu from "./MobileMenu";
import { useAuth } from "@/hooks/useAuth";

interface AdminHeaderProps {
  onMenuClick: () => void;
}

export default function AdminHeader({ onMenuClick }: AdminHeaderProps) {
  
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const isLight = theme === "light";
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const { logout } = useAuth();

  const handleLogout = () => {
    logout(); 
    navigate("/");
  };


  return (
    <>
      <header
       className={
          isLight
            ? "bg-[#FEF8E8] backdrop-blur-md border-b border-[#302A36]/20 fixed w-full top-0 z-40"
            : "bg-[#302A36] backdrop-blur-md border-b border-[#00D4FF]/20 fixed w-full top-0 z-40"
        }
      >
        <div className="flex items-center justify-between p-4">
          {/* Left side - Logo + Mobile Menu */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-lg border border-transparent hover:border-[#23FFFF] transition-colors bg-transparent focus:outline-none"
              aria-label="Toggle menu"
            >
              <Menu
                className={isLight ? "h-6 w-6 text-[#302A36]" : "h-6 w-6 text-[#23FFFF]"}
              />
            </button>

            <div className="w-8 h-8 rounded-lg flex items-center justify-center">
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
             Community Lead Dashboard
            </h1>
          </div>

          {/* Desktop Controls */}
          <div className="hidden md:flex items-center space-x-4">
            <LanguageSelector />

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full border border-transparent hover:border-[#23FFFF] transition-colors bg-transparent focus:outline-none"
              aria-label="Toggle dark mode"
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5 md:h-6 md:w-6 text-[#23FFFF]" />
              ) : (
                <Moon className="h-5 w-5 md:h-6 md:w-6 text-[#302A36]" />
              )}
            </button>

            {/* Logout */}
            <Button
              onClick={handleLogout}
              className={cn(
                "font-heading group relative inline-flex items-center justify-center px-3 py-2 font-bold rounded-xl shadow-lg overflow-hidden transition-all duration-500 ease-in-out transform hover:scale-105 hover:shadow-2xl focus:outline-none focus:ring-4",
                isLight
                  ? "text-[#302A36] bg-[#23FFFF] hover:shadow-[#302A36]/20 focus:ring-[#302A36]/30"
                  : "text-black bg-[#23FFFF] hover:shadow-[#23FFFF]/40 focus:ring-[#23FFFF]/50"
              )}
            >
              <LogOut className="w-4 h-4" />
              {t("logout")}
            </Button>
          </div>

          {/* Mobile logout button */}
          <div className="md:hidden">
            <button
              onClick={handleLogout}
              className={cn(
                "p-2 rounded-lg border border-transparent transition-colors focus:outline-none",
                isLight
                  ? "text-[#302A36] hover:border-[#302A36]/30"
                  : "text-[#23FFFF] hover:border-[#23FFFF]/30"
              )}
              aria-label="Logout"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
    </>
  );
}
