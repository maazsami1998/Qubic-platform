// ==========================================
// COMPLETE FIXED AMBASSADOR HEADER
// ==========================================

import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import React from "react";
import logoImage from "@/assests/images/Qubic-Symbol-White.png";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/hooks/useLanguage";
import { Sun, Moon, Menu, Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import LanguageSelector from "./LanguageSelector";
import MobileMenu from "./MobileMenu";
import { getNotifications, markNotificationsAsRead } from "@/api/contributionTypes";

const NotificationDropdown = ({
  isLight,
  notifications
}: {
  isLight: boolean;
  notifications: any[];
}) => {
  return (
    <div
      className={cn(
        "absolute right-0 mt-3 w-64 rounded-lg shadow-2xl transition-all duration-300 transform z-50",
        isLight ? "bg-white border border-gray-200 text-[#302A36]" : "bg-[#423C47] border border-[#23FFFF]/40 text-white"
      )}
      style={{ top: "100%" }}
    >
      <div className="p-4 space-y-2">
        <h4 className="font-bold border-b pb-1">Notifications</h4>

        {notifications.length === 0 ? (
          <p className="text-sm italic opacity-80">No new notifications.</p>
        ) : (
          <ul className="space-y-2">
            {notifications.map((item, index) => (
              <li key={index} className="text-sm p-2 rounded-md">
                <span className="font-semibold">{item.title}</span>
                <p className="text-xs opacity-80">{item.message}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

interface AmbassadorHeaderProps {
  onMenuClick: () => void;
}

export default function AmbassadorHeader({ onMenuClick }: AmbassadorHeaderProps) {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const isLight = theme === "light";

  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = React.useState(false);

  const [notifications, setNotifications] = React.useState<any[]>([]);
  const [hasUnread, setHasUnread] = React.useState(false);

  // Fetch notifications
  React.useEffect(() => {
    const loadNotifications = async () => {
      try {
        const data = await getNotifications();
        // Only show unread notifications
        const unreadNotifications = data.filter((n: any) => !n.read);
        setNotifications(unreadNotifications || []);
        setHasUnread(unreadNotifications.length > 0);
      } catch (err) {
        console.error("Failed to fetch notifications:", err);
      }
    };

    loadNotifications();
  }, []);

  // Handle notification click
  const handleNotificationClick = async () => {
    const newState = !isNotificationOpen;
    setIsNotificationOpen(newState);

    if (newState && hasUnread) {
      try {
        await markNotificationsAsRead();

        // Refresh from backend
        const updated = await getNotifications();

        // Use only unread notifications
        const unread = updated.filter((n: any) => !n.read);

        setNotifications(unread);
        setHasUnread(unread.length > 0);

      } catch (err) {
        console.error("Failed to mark notifications as read:", err);
      }
    }
  };


  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  // Close when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isNotificationOpen &&
        !(event.target as HTMLElement).closest(".notification-area")
      ) {
        setIsNotificationOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isNotificationOpen]);

  return (
    <>
      <header
        className={
          isLight
            ? "bg-[#FEF8E8] backdrop-blur-md border-b border-[#302A36]/20 fixed w-full top-0 z-40"
            : "bg-[#302A36] backdrop-blur-md border-b border-[#00D4FF]/20 fixed w-full top-0 z-40"
        }
      >
        <div className="flex items-center justify-between p-4 relative">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-lg border border-transparent hover:border-[#23FFFF]"
            >
              <Menu className={isLight ? "h-6 w-6 text-[#302A36]" : "h-6 w-6 text-[#23FFFF]"} />
            </button>

            <div className="w-8 h-8 rounded-lg flex items-center justify-center">
              <img
                src={logoImage}
                alt="Logo img"
                style={isLight ? { filter: "brightness(0)" } : {}}
              />
            </div>
            <h1
              className={cn(
                "text-lg md:text-xl font-heading",
                isLight ? "text-[#302A36]" : "text-white"
              )}
            >
              {t("ambassador.platform")}
            </h1>
          </div>

          {/* Desktop Controls */}
          <div className="hidden md:flex items-center space-x-4">
            <LanguageSelector />

            {/* Notification */}
            <div className="relative notification-area">
              <button
                onClick={handleNotificationClick}
                className="p-2 rounded-full border border-transparent relative"
              >
                <Bell className={isLight ? "h-5 w-5 text-[#302A36]" : "h-5 w-5 text-[#23FFFF]"} />

                {/* Badge */}
                {hasUnread && notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                    {notifications.length}
                  </span>
                )}
              </button>

              {isNotificationOpen && (
                <NotificationDropdown
                  isLight={isLight}
                  notifications={notifications}
                />
              )}
            </div>

            {/* Theme */}
            <button onClick={toggleTheme} className="p-2 rounded-full border border-transparent">
              {theme === "dark" ? (
                <Sun className="h-6 w-6 text-[#23FFFF]" />
              ) : (
                <Moon className="h-6 w-6 text-[#302A36]" />
              )}
            </button>

            {/* Logout */}
            <Button
              onClick={handleLogout}
              className={cn(
                "font-heading px-6 py-3 font-bold rounded-xl shadow-lg",
                isLight ? "text-[#302A36] bg-[#23FFFF]" : "text-black bg-[#23FFFF]"
              )}
            >
              {t("logout")}
            </Button>
          </div>

          {/* Mobile Right Icons */}
          <div className="md:hidden flex items-center space-x-2">
            <div className="relative notification-area">
              <button
                onClick={handleNotificationClick}
                className="p-2 rounded-full border border-transparent relative"
              >
                <Bell className={isLight ? "h-6 w-6 text-[#302A36]" : "h-6 w-6 text-[#23FFFF]"} />

                {/* Badge */}
                {hasUnread && notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                    {notifications.length}
                  </span>
                )}
              </button>

              {isNotificationOpen && (
                <NotificationDropdown
                  isLight={isLight}
                  notifications={notifications}
                />
              )}
            </div>

            <Button
              onClick={handleLogout}
              className={cn(
                "px-3 py-2 font-bold rounded-xl shadow-lg",
                isLight ? "text-[#302A36] bg-[#e6e0d0]" : "text-white bg-[#23FFFF]"
              )}
            >
              {t("logout")}
            </Button>
          </div>
        </div>
      </header>

      <MobileMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />
    </>
  );
}