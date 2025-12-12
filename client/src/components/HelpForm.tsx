import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTheme } from "@/hooks/useTheme";
import { createHelpRequest } from "@/api/help";

export default function HelpForm() {
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [description, setDescription] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await createHelpRequest(name, email, description);
      setSubmitted(true);
    } catch (err: any) {
      setError(
        err?.response?.data?.message || "Something went wrong. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      <Card
        className={cn(
          "rounded-2xl shadow-lg transition-all duration-300",
          isLight
            ? "bg-[#FEF8E8] border border-[#302A36]/20"
            : "bg-[#302A36] border border-[#00D4FF]/20"
        )}
      >
        <CardHeader>
          <CardTitle
            className={cn(
              "text-2xl font-semibold text-center",
              isLight ? "text-[#302A36]" : "text-[#23FFFF]"
            )}
          >
            Need Help?
          </CardTitle>
          <p
            className={cn(
              "text-center text-sm mt-1",
              isLight ? "text-gray-600" : "text-gray-300"
            )}
          >
            Fill out the form below and our team will get back to you soon.
          </p>
        </CardHeader>

        <CardContent>
          {submitted ? (
            <div className="text-center py-6 text-green-500 font-medium">
              Thank you! Your message has been sent successfully.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                type="email"
                placeholder="Your Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Textarea
                placeholder="Describe your issue or question"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                required
              />

              {error && (
                <p className="text-red-500 text-sm text-center">{error}</p>
              )}

              <Button
                type="submit"
                disabled={loading}
                className={cn(
                  "w-full py-2 font-medium text-base rounded-lg transition-all duration-300",
                  isLight
                    ? "bg-[#302A36] text-[#23FFFF] hover:bg-[#42394B]"
                    : "bg-[#23FFFF] text-[#302A36] hover:bg-[#B9E64E]"
                )}
              >
                {loading ? "Submitting..." : "Submit"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
