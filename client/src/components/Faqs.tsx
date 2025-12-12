import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTheme } from "@/hooks/useTheme";

export default function FAQs() {
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs = [
    {
      question: "How do I update my profile?",
      answer: "You can update your profile by going to Settings and editing your personal details."
    },
    {
      question: "How do I reset my password?",
      answer: "Use the Forgot Password option on the login page to receive a reset link."
    },
    {
      question: "Where can I view my dashboard stats?",
      answer: "All your stats are available on the Dashboard page after logging in."
    },
    {
      question: "How can I contact support?",
      answer: "Use the Help section or submit the HelpForm to reach our support team."
    }
  ];

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="w-full max-w-3xl mx-auto p-6">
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
            Frequently Asked Questions
          </CardTitle>
          <p
            className={cn(
              "text-center text-sm mt-1",
              isLight ? "text-gray-600" : "text-gray-300"
            )}
          >
            Find answers to the most common questions.
          </p>
        </CardHeader>

        <CardContent>
          <div className="space-y-4">
            {faqs.map((item, index) => (
              <div
                key={index}
                className={cn(
                  "rounded-xl p-4 cursor-pointer transition-all",
                  isLight
                    ? "bg-white border border-gray-200"
                    : "bg-[#1F1A22] border border-[#23FFFF]/20"
                )}
                onClick={() => toggleFAQ(index)}
              >
                <div className="flex justify-between items-center">
                  <p
                    className={cn(
                      "font-medium",
                      isLight ? "text-[#302A36]" : "text-[#23FFFF]"
                    )}
                  >
                    {item.question}
                  </p>
                  <span
                    className={cn(
                      "text-xl font-bold",
                      isLight ? "text-[#302A36]" : "text-[#23FFFF]"
                    )}
                  >
                    {openIndex === index ? "-" : "+"}
                  </span>
                </div>

                {openIndex === index && (
                  <p
                    className={cn(
                      "mt-2 text-sm",
                      isLight ? "text-gray-600" : "text-gray-300"
                    )}
                  >
                    {item.answer}
                  </p>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
