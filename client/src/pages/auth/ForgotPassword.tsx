import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";
import { ArrowLeft, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { forgotPassword } from "@/api/auth";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState<"success" | "error" | "">("");
  const [loading, setLoading] = useState(false);
  const [fieldError, setFieldError] = useState<string>("");

  const validateEmail = () => {
    if (!email.trim()) {
      setFieldError("Email is required");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldError("Please enter a valid email address");
      return false;
    }
    setFieldError("");
    return true;
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    setMsgType("");

    if (!validateEmail()) {
      return;
    }

    setLoading(true);

    try {
      const res = await forgotPassword(email);
      setMsg(res.message || "Password reset link has been sent to your email");
      setMsgType("success");

      setTimeout(() => navigate("/login"), 3000);
    } catch (err: any) {
      console.error("Forgot password error:", err);
      
      // Handle different error scenarios
      if (err.response?.status === 404) {
        setMsg("No account found with this email address.");
        setMsgType("error");
      } else if (err.response?.status === 400) {
        setMsg(err.response?.data?.message || "Invalid email address.");
        setMsgType("error");
      } else if (err.response?.status === 500) {
        setMsg("Server error. Please try again later.");
        setMsgType("error");
      } else if (err.message === "Network Error") {
        setMsg("Unable to connect to server. Please check your internet connection.");
        setMsgType("error");
      } else {
        const errorMsg = err.response?.data?.message || "Failed to send reset link. Please try again.";
        setMsg(errorMsg);
        setMsgType("error");
      }
    } finally {
      setLoading(false);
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
        <button
          onClick={() => navigate("/login")}
          disabled={loading}
          className={cn(
            "flex items-center gap-2 text-sm font-medium transition-all duration-200 hover:gap-3 group",
            isLight 
              ? "text-[#302A36]/70 hover:text-[#302A36]" 
              : "text-[#00D4FF]/70 hover:text-[#00D4FF]",
            loading && "opacity-50 cursor-not-allowed"
          )}
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span>Back to Login</span>
        </button>

        {/* MESSAGE DISPLAY */}
        {msg && (
          <div
            className={cn(
              "mt-4 p-3 rounded-lg text-sm font-medium flex items-start gap-2",
              msgType === "success"
                ? "bg-green-100 text-green-700 border border-green-300"
                : "bg-red-100 text-red-700 border border-red-300"
            )}
          >
            {msgType === "success" ? (
              <CheckCircle size={18} className="flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
            )}
            <p>{msg}</p>
          </div>
        )}

        <CardHeader>
          <CardTitle
            className={cn("text-3xl font-bold text-center", 
              isLight ? "text-[#302A36]" : "text-[#23FFFF]"
            )}
          >
            Reset Password
          </CardTitle>
          <p
            className={cn(
              "text-center mt-3 text-sm",
              isLight ? "text-[#302A36]/60" : "text-gray-400"
            )}
          >
            Enter your email address and we'll send you a link to reset your password
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleReset} className="space-y-4">
            {/* Email Input */}
            <div className="space-y-2">
              <Input
                id="email"
                placeholder="you@example.com"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setFieldError("");
                  setMsg("");
                  setMsgType("");
                }}
                disabled={loading}
                className={cn(
                  "transition-all duration-200",
                  isLight
                    ? "bg-white border-[#302A36]/10 focus:border-[#23FFFF] text-[#302A36]"
                    : "bg-[#1a1621] border-[#00D4FF]/20 focus:border-[#23FFFF] text-white",
                  fieldError && "border-red-500",
                  loading && "opacity-60 cursor-not-allowed"
                )}
                required
              />
              {fieldError && (
                <div className="flex items-center gap-1 text-xs" style={{ color: '#EF4444' }}>
                  <AlertCircle size={12} />
                  <span>{fieldError}</span>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading || msgType === "success"}
              className={cn(
                "w-full h-10 text-base font-semibold shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-[1.02] flex items-center justify-center gap-2",
                "bg-gradient-to-r from-[#23FFFF] to-[#00D4FF] hover:from-[#00D4FF] hover:to-[#23FFFF]",
                "text-[#302A36]",
                (loading || msgType === "success") && "opacity-70 cursor-not-allowed hover:scale-100"
              )}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Sending...
                </>
              ) : msgType === "success" ? (
                <>
                  <CheckCircle size={18} />
                  Link Sent
                </>
              ) : (
                'Send Reset Link'
              )}
            </Button>

            {/* Additional Info */}
            {msgType === "success" && (
              <p className="text-xs text-center" style={{ color: isLight ? '#6B6B6B' : '#9CA3AF' }}>
                Redirecting to login page in a moment...
              </p>
            )}

            {/* Back to Login Link */}
            <div className="text-center mt-4">
              <p className="text-sm" style={{ color: isLight ? '#6B6B6B' : '#9CA3AF' }}>
                Remember your password?{' '}
                <span
                  onClick={() => !loading && navigate("/login")}
                  className={cn(
                    "font-semibold cursor-pointer hover:underline transition-colors",
                    isLight ? "text-[#00D4FF]" : "text-[#23FFFF]",
                    loading && "opacity-50 pointer-events-none"
                  )}
                >
                  Back to Login
                </span>
              </p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}