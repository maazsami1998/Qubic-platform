import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

export default function ResetPassword() {
  const navigate = useNavigate();
  const { token } = useParams();
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState<"success" | "error" | "">("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");

    if (password !== confirm) {
      setMsg("Passwords do not match");
      setMsgType("error");
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:5000/api/auth/reset-password/${token}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setMsg(data.message || "Unable to reset password");
        setMsgType("error");
        return;
      }

      setMsg("Password reset successful");
      setMsgType("success");

      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setMsg("Server error");
      setMsgType("error");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <Card
        className={cn(
          "w-full max-w-md p-6 shadow-lg backdrop-blur-md",
          isLight ? "bg-[#FEF8E8] border-[#302A36]/20" : "bg-[#302A36] border-[#00D4FF]/20"
        )}
      >
        {/* MESSAGE BOX */}
        {msg && (
          <div
            className={cn(
              "mb-4 p-3 rounded-md text-sm font-medium text-center",
              msgType === "success"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            )}
          >
            {msg}
          </div>
        )}

        <CardHeader>
          <CardTitle
            className={cn(
              "text-3xl font-bold text-center",
              isLight ? "text-[#302A36]" : "text-[#23FFFF]"
            )}
          >
            Create New Password
          </CardTitle>
          <p
            className={cn(
              "text-center mt-3 text-sm",
              isLight ? "text-[#302A36]/60" : "text-gray-400"
            )}
          >
            Enter a new password for your account
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              type="password"
              placeholder="New password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={cn(
                isLight
                  ? "bg-white border-[#302A36]/10 focus:border-[#23FFFF] text-[#302A36]"
                  : "bg-[#1a1621] border-[#00D4FF]/20 focus:border-[#23FFFF] text-white"
              )}
              required
            />

            <Input
              type="password"
              placeholder="Confirm password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={cn(
                isLight
                  ? "bg-white border-[#302A36]/10 focus:border-[#23FFFF] text-[#302A36]"
                  : "bg-[#1a1621] border-[#00D4FF]/20 focus:border-[#23FFFF] text-white"
              )}
              required
            />

            <Button
              type="submit"
              className={cn(
                "w-full h-10 text-base font-semibold shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-[1.02]",
                "bg-gradient-to-r from-[#23FFFF] to-[#00D4FF] hover:from-[#00D4FF] hover:to-[#23FFFF]",
                "text-[#302A36]"
              )}
            >
              Reset Password
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
