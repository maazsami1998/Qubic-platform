import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate, useLocation } from "react-router-dom";
import React from "react";
import logoImage from "@/assests/images/Qubic-Symbol-White.png";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/hooks/useLanguage";
import { Sun, Moon, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import LanguageSelector from "./LanguageSelector";
import MobileMenu from "./MobileMenu";

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const { user: authUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const isLight = theme === "light";
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  // REMOVED: Auto-redirect logic that was causing the issue
  // Users can now access "/" page even when logged in

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <>
      <header className={isLight
        ? "bg-[#FEF8E8] backdrop-blur-md border-b border-[#302A36]/20 fixed w-full top-0 z-40"
        : "bg-[#302A36] backdrop-blur-md border-b border-[#00D4FF]/20 fixed w-full top-0 z-40"
      }>
        <div className="flex items-center justify-between p-4">
          {/* Logo + Mobile menu */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-lg border border-transparent hover:border-[#23FFFF] transition-colors bg-transparent focus:outline-none"
              aria-label="Toggle menu"
            >
              <Menu className={isLight ? "h-6 w-6 text-[#302A36]" : "h-6 w-6 text-[#23FFFF]"} />
            </button>

            <div className="w-8 h-8 rounded-lg flex items-center justify-center">
              <img src={logoImage} alt="Logo img" style={isLight ? { filter: "brightness(0)" } : {}} />
            </div>
          </div>

          {/* Desktop Controls */}
          <div className="hidden md:flex items-center space-x-4">
            <LanguageSelector />

            <button onClick={toggleTheme} className="p-2 rounded-full border border-transparent hover:border-[#23FFFF] transition-colors">
              {theme === "dark" ? <Sun className="h-5 w-5 md:h-6 md:w-6 text-[#23FFFF]" /> : <Moon className="h-5 w-5 md:h-6 md:w-6 text-[#302A36]" />}
            </button>

            {authUser && (authUser.role === "admin" || authUser.role === "ambassador") ? (
              <Button
                onClick={() => {
                  if (authUser.role === "admin") {
                    navigate("/community-lead");
                  } else if (authUser.role === "ambassador") {
                    navigate("/dashboard");
                  }
                }}
                className={cn(
                  "font-heading group relative inline-flex items-center justify-center px-6 py-3 font-bold rounded-xl shadow-lg overflow-hidden transition-all duration-500 ease-in-out transform hover:scale-105 hover:shadow-2xl focus:outline-none focus:ring-4 mr-2",
                  isLight
                    ? "text-[#302A36] bg-[#23FFFF] hover:shadow-[#302A36]/20 focus:ring-[#302A36]/30"
                    : "text-black bg-[#23FFFF] hover:shadow-[#23FFFF]/40 focus:ring-[#23FFFF]/50"
                )}
              >
                {t("Dashboard") || "Dashboard"}
              </Button>

            ) : null}

            <Button
              onClick={authUser ? handleLogout : () => navigate("/login")}
              className={cn(
                "font-heading group relative inline-flex items-center justify-center px-6 py-3 font-bold rounded-xl shadow-lg overflow-hidden transition-all duration-500 ease-in-out transform hover:scale-105 hover:shadow-2xl focus:outline-none focus:ring-4",
                isLight
                  ? "text-[#302A36] bg-[#23FFFF] hover:shadow-[#302A36]/20 focus:ring-[#302A36]/30"
                  : "text-black bg-[#23FFFF] hover:shadow-[#23FFFF]/40 focus:ring-[#23FFFF]/50"
              )}
            >
              {authUser ? t("Logout") : t("Login / Signup")}
            </Button>

          </div>

          {/* Mobile Auth Button */}
          <div className="md:hidden flex items-center space-x-2">
            {authUser && (authUser.role === "admin" || authUser.role === "ambassador") ? (
              <Button
                onClick={() => {
                  // Navigate to appropriate dashboard based on role
                  if (authUser.role === "admin") {
                    navigate("/community-lead");
                  } else if (authUser.role === "ambassador") {
                    navigate("/dashboard");
                  }
                }}
                className={cn(
                  "font-heading group relative inline-flex items-center justify-center px-3 py-2 font-bold rounded-xl shadow-lg overflow-hidden transition-all duration-500 ease-in-out transform hover:scale-105 hover:shadow-2xl focus:outline-none focus:ring-4",
                  isLight
                    ? "text-[#302A36] bg-gradient-to-r from-[#FEF8E8] via-[#e6e0d0] to-[#e6e0d0] hover:shadow-[#302A36]/20 focus:ring-[#302A36]/30"
                    : "text-white bg-gradient-to-r from-[#302A36] via-[#6e7d49] to-[#23FFFF] hover:shadow-[#23FFFF]/40 focus:ring-[#23FFFF]/50"
                )}
              >
                {t("Dashboard") || "Dashboard"}
              </Button>
            ) : null}
            
            <Button
              onClick={authUser ? handleLogout : () => navigate("/login")}
              className={cn(
                "font-heading group relative inline-flex items-center justify-center px-3 py-2 font-bold rounded-xl shadow-lg overflow-hidden transition-all duration-500 ease-in-out transform hover:scale-105 hover:shadow-2xl focus:outline-none focus:ring-4",
                isLight
                  ? "text-[#302A36] bg-gradient-to-r from-[#FEF8E8] via-[#e6e0d0] to-[#e6e0d0] hover:shadow-[#302A36]/20 focus:ring-[#302A36]/30"
                  : "text-white bg-gradient-to-r from-[#302A36] via-[#6e7d49] to-[#23FFFF] hover:shadow-[#23FFFF]/40 focus:ring-[#23FFFF]/50"
              )}
            >
              {authUser ? t("Logout") : t("Login / Signup")}
            </Button>
          </div>
        </div>
      </header>

      <MobileMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />
    </>
  );
}