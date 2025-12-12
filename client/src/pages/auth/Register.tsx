import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";
import { SiDiscord } from "react-icons/si";
import { useAuthContext } from "@/context/AuthContext";
import { AlertCircle, Loader2, Eye, EyeOff } from "lucide-react";

export default function Register() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { register } = useAuthContext();
  const isLight = theme === "light";

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{name?: string; email?: string; password?: string}>({});
  const [showPassword, setShowPassword] = useState(false);

  const validateForm = () => {
    const errors: {name?: string; email?: string; password?: string} = {};
    
    if (!form.name.trim()) {
      errors.name = "Name is required";
    } else if (form.name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters";
    }
    
    if (!form.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errors.email = "Please enter a valid email address";
    }
    
    if (!form.password) {
      errors.password = "Password is required";
    } else if (form.password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const user = await register(form);

      if (user.role === "superadmin") navigate("/super-admin");
      else if (user.role === "admin") navigate("/admin");
      else if (user.role === "ambassador") navigate("/dashboard");
      else navigate("/");
    } catch (err: any) {
      console.error("Register error:", err);
      
      // Handle different error scenarios
      if (err.response?.status === 409) {
        setError("An account with this email already exists.");
      } else if (err.response?.status === 400) {
        setError(err.response?.data?.message || "Invalid registration details.");
      } else if (err.response?.status === 500) {
        setError("Server error. Please try again later.");
      } else if (err.message === "Network Error") {
        setError("Unable to connect to server. Please check your internet connection.");
      } else {
        setError(err?.response?.data?.message || "Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDiscordRegister = () => {

    window.location.href = `https://discord.com/oauth2/authorize?client_id=1444968133956862055&response_type=code&redirect_uri=http%3A%2F%2Flocalhost%3A5000%2Fapi%2Fauth%2Fdiscord%2Fcallback&scope=identify+email`;
    
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <Card
        className={cn(
          "w-full max-w-md p-6 shadow-lg backdrop-blur-md",
          isLight
            ? "bg-[#FEF8E8] border-[#302A36]/20"
            : "bg-[#302A36] border-[#00D4FF]/20"
        )}
      >
        <CardHeader>
          <CardTitle
            className={cn(
              "text-3xl font-bold text-center",
              isLight ? "text-[#302A36]" : "text-[#23FFFF]"
            )}
          >
            Create an account
          </CardTitle>
          <p className={cn(
            "text-center mt-2 text-sm",
            isLight ? "text-[#302A36]/60" : "text-gray-400"
          )}>
            Sign up to get started with your journey
          </p>
        </CardHeader>

        <CardContent className="pb-8 px-8">
          <form onSubmit={handleRegister} className="space-y-4">
            {/* Name Input */}
            <div className="space-y-2">
              <Input
                id="name"
                placeholder="John Doe"
                type="text"
                value={form.name}
                onChange={(e) => {
                  setForm({ ...form, name: e.target.value });
                  setFieldErrors(prev => ({...prev, name: undefined}));
                  setError(null);
                }}
                disabled={loading}
                className={cn(
                  "pl-11 h-12 transition-all duration-200",
                  isLight 
                    ? "bg-white border-[#302A36]/10 focus:border-[#23FFFF] text-[#302A36]" 
                    : "bg-[#1a1621] border-[#00D4FF]/20 focus:border-[#23FFFF] text-white",
                  fieldErrors.name && "border-red-500",
                  loading && "opacity-60 cursor-not-allowed"
                )}
                required
              />
              {fieldErrors.name && (
                <div className="flex items-center gap-1 text-xs" style={{ color: '#EF4444' }}>
                  <AlertCircle size={12} />
                  <span>{fieldErrors.name}</span>
                </div>
              )}
            </div>

            {/* Email Input */}
            <div className="space-y-2">
              <Input
                id="email"
                placeholder="you@example.com"
                type="email"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  setFieldErrors(prev => ({...prev, email: undefined}));
                  setError(null);
                }}
                disabled={loading}
                className={cn(
                  "pl-11 h-12 transition-all duration-200",
                  isLight 
                    ? "bg-white border-[#302A36]/10 focus:border-[#23FFFF] text-[#302A36]" 
                    : "bg-[#1a1621] border-[#00D4FF]/20 focus:border-[#23FFFF] text-white",
                  fieldErrors.email && "border-red-500",
                  loading && "opacity-60 cursor-not-allowed"
                )}
                required
              />
              {fieldErrors.email && (
                <div className="flex items-center gap-1 text-xs" style={{ color: '#EF4444' }}>
                  <AlertCircle size={12} />
                  <span>{fieldErrors.email}</span>
                </div>
              )}
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <div className="relative">
                <Input
                  id="password"
                  placeholder="Enter your password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => {
                    setForm({ ...form, password: e.target.value });
                    setFieldErrors(prev => ({...prev, password: undefined}));
                    setError(null);
                  }}
                  disabled={loading}
                  className={cn(
                    "pl-11 h-12 pr-12 transition-all duration-200",
                    isLight 
                      ? "bg-white border-[#302A36]/10 focus:border-[#23FFFF] text-[#302A36]" 
                      : "bg-[#1a1621] border-[#00D4FF]/20 focus:border-[#23FFFF] text-white",
                    fieldErrors.password && "border-red-500",
                    loading && "opacity-60 cursor-not-allowed"
                  )}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-md transition-colors"
                  style={{ 
                    color: isLight ? '#6B6B6B' : '#9CA3AF',
                    opacity: loading ? 0.5 : 1,
                    cursor: loading ? 'not-allowed' : 'pointer'
                  }}
                  onMouseEnter={(e) => !loading && (e.currentTarget.style.background = isLight ? '#F3F4F6' : 'rgba(255, 255, 255, 0.1)')}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {fieldErrors.password && (
                <div className="flex items-center gap-1 text-xs" style={{ color: '#EF4444' }}>
                  <AlertCircle size={12} />
                  <span>{fieldErrors.password}</span>
                </div>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-3 flex items-start gap-2">
                <AlertCircle size={16} style={{ color: '#EF4444', flexShrink: 0, marginTop: '2px' }} />
                <p className="text-red-500 text-sm">{error}</p>
              </div>
            )}

            {/* Register Button */}
            <Button 
              type="submit" 
              className={cn(
                "w-full h-12 text-base font-semibold shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-[1.02] flex items-center justify-center gap-2",
                "bg-gradient-to-r from-[#23FFFF] to-[#00D4FF] hover:from-[#00D4FF] hover:to-[#23FFFF]",
                "text-[#302A36]",
                loading && "opacity-70 cursor-not-allowed hover:scale-100"
              )}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Registering...
                </>
              ) : (
                'Register'
              )}
            </Button>

            {/* Divider */}
            <div className="relative flex items-center justify-center my-5">
              <div className={cn(
                "w-full h-px",
                isLight ? "bg-[#302A36]/20" : "bg-gray-700"
              )} />
              <span className={cn(
                "absolute px-3 text-sm",
                isLight 
                  ? "bg-[#FEF8E8] text-[#302A36]/60" 
                  : "bg-[#302A36] text-gray-400"
              )}>
                or
              </span>
            </div>

            {/* Discord Register Button */}
            <Button
              type="button"
              onClick={handleDiscordRegister}
              disabled={loading}
              className={cn(
                "w-full h-12 flex items-center justify-center gap-3 bg-[#5865F2] hover:bg-[#4752C4] text-white font-semibold rounded-lg shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-[1.02]",
                loading && "opacity-70 cursor-not-allowed hover:scale-100"
              )}
            >
              <SiDiscord className="text-xl" />
              Continue with Discord
            </Button>

            {/* Login Link */}
            <p className={cn(
              "text-sm text-center mt-4",
              isLight ? "text-[#302A36]/70" : "text-gray-400"
            )}>
              Already have an account?{" "}
              <span
                onClick={() => !loading && navigate("/login")}
                className={cn(
                  "font-semibold cursor-pointer hover:underline transition-colors",
                  isLight ? "text-[#00D4FF]" : "text-[#23FFFF]",
                  loading && "opacity-50 pointer-events-none"
                )}
              >
                Login
              </span>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}