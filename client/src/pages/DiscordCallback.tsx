// src/pages/DiscordCallback.tsx
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";
import { Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { useAuthContext } from "@/context/AuthContext";

export default function DiscordCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { theme } = useTheme();
  const { setAuthData } = useAuthContext();
  const isLight = theme === "light";

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Authenticating with Discord...");

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Get token and role from URL params
        const token = searchParams.get("token");
        const role = searchParams.get("role");
        const error = searchParams.get("error");

        // Check for error from backend
        if (error) {
          setStatus("error");
          setMessage(
            error === "discord_failed"
              ? "Discord authentication failed. Please try again."
              : "An error occurred during authentication."
          );
          setTimeout(() => navigate("/login"), 3000);
          return;
        }

        // Check if token exists
        if (!token) {
          setStatus("error");
          setMessage("No authentication token received.");
          setTimeout(() => navigate("/login"), 3000);
          return;
        }

        // Store token in localStorage
        localStorage.setItem("token", token);

        // Decode token to get user info
        const payload = JSON.parse(atob(token.split(".")[1]));
        
        // Set auth context
        if (setAuthData) {
          setAuthData({
            user: {
              id: payload.id,
              email: payload.email,
              role: role || payload.role,
            },
            token,
          });
        }

        setStatus("success");
        setMessage("Successfully authenticated! Redirecting...");

        // Redirect based on role
        setTimeout(() => {
          if (role === "superadmin") {
            navigate("/super-admin");
          } else if (role === "admin") {
            navigate("/admin");
          } else if (role === "ambassador") {
            navigate("/dashboard");
          } else {
            navigate("/");
          }
        }, 1500);
      } catch (err) {
        console.error("Discord callback error:", err);
        setStatus("error");
        setMessage("Failed to process authentication. Please try again.");
        setTimeout(() => navigate("/login"), 3000);
      }
    };

    handleCallback();
  }, [searchParams, navigate, setAuthData]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <Card
        className={cn(
          "w-full max-w-md p-8 shadow-lg backdrop-blur-md",
          isLight
            ? "bg-[#FEF8E8] border-[#302A36]/20"
            : "bg-[#302A36] border-[#00D4FF]/20"
        )}
      >
        <CardContent className="flex flex-col items-center space-y-6 p-6">
          {status === "loading" && (
            <>
              <Loader2
                size={64}
                className="animate-spin"
                style={{ color: isLight ? "#00D4FF" : "#23FFFF" }}
              />
              <h2
                className={cn(
                  "text-2xl font-bold text-center",
                  isLight ? "text-[#302A36]" : "text-[#23FFFF]"
                )}
              >
                Authenticating
              </h2>
              <p
                className={cn(
                  "text-center",
                  isLight ? "text-[#302A36]/70" : "text-gray-400"
                )}
              >
                {message}
              </p>
            </>
          )}

          {status === "success" && (
            <>
              <div className="rounded-full bg-green-500/20 p-4">
                <CheckCircle2 size={64} className="text-green-500" />
              </div>
              <h2
                className={cn(
                  "text-2xl font-bold text-center",
                  isLight ? "text-[#302A36]" : "text-[#23FFFF]"
                )}
              >
                Success!
              </h2>
              <p
                className={cn(
                  "text-center",
                  isLight ? "text-[#302A36]/70" : "text-gray-400"
                )}
              >
                {message}
              </p>
            </>
          )}

          {status === "error" && (
            <>
              <div className="rounded-full bg-red-500/20 p-4">
                <AlertCircle size={64} className="text-red-500" />
              </div>
              <h2
                className={cn(
                  "text-2xl font-bold text-center",
                  isLight ? "text-[#302A36]" : "text-[#23FFFF]"
                )}
              >
                Authentication Failed
              </h2>
              <p
                className={cn(
                  "text-center",
                  isLight ? "text-[#302A36]/70" : "text-gray-400"
                )}
              >
                {message}
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}