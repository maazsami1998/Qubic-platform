import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";

export default function ContributionDetails({ contribution, onBack }: {
  contribution: {
    ambassador: string;
    community: string;
    submissionUrl: string;
    date: string;
    description: string;
  };
  onBack: () => void;
}) {
  const { theme } = useTheme();
  const isLight = theme === "light";

  return (
    <Card
      className={cn(
        "backdrop-blur-md transition-all duration-200",
        isLight
          ? "bg-[#FEF8E8] border-[#302A36]/20"
          : "bg-[#302A36] border-[#00D4FF]/20"
      )}
    >
      <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between space-y-3 md:space-y-0">
        <CardTitle
          className={cn(
            "text-xl md:text-2xl font-bold flex items-center font-heading transition-colors duration-200",
            isLight ? "text-[#302A36]" : "text-[#23FFFF]"
          )}
        >
          <FileText className="h-5 w-5 md:h-6 md:w-6 mr-2" />
          Contribution Details
        </CardTitle>

        <Button
          onClick={onBack}
          variant="outline"
          className={cn(
            "px-4 py-2 text-sm md:text-base font-medium",
            isLight
              ? "bg-white text-[#302A36] border-[#302A36]/30 hover:bg-[#e6e0d0]"
              : "bg-gray-800 text-[#A5A5A5] border-gray-600 hover:bg-gray-700"
          )}
        >
          ← Back to Review Queue
        </Button>
      </CardHeader>

      <CardContent className="space-y-4 md:space-y-6">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <p className="font-semibold">Ambassador</p>
            <p>{contribution.ambassador}</p>
          </div>
          <div>
            <p className="font-semibold">Community</p>
            <p>{contribution.community}</p>
          </div>
          <div>
            <p className="font-semibold">Submitted On</p>
            <p>{contribution.date}</p>
          </div>
          <div>
            <p className="font-semibold">Submission URL</p>
            <a
              href={contribution.submissionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:underline"
            >
              {contribution.submissionUrl}
            </a>
          </div>
        </div>

        <div>
          <p className="font-semibold">Description</p>
          <p className="text-sm md:text-base text-gray-600 dark:text-gray-300">
            {contribution.description}
          </p>
        </div>

        <div className="flex gap-3 pt-3">
          <Button
            className={cn(
              "px-5 py-2 font-semibold",
              isLight
                ? "bg-green-500 text-white hover:bg-green-600"
                : "bg-green-600 text-white hover:bg-green-500"
            )}
          >
            Approve
          </Button>
          <Button
            className={cn(
              "px-5 py-2 font-semibold",
              isLight
                ? "bg-red-500 text-white hover:bg-red-600"
                : "bg-red-600 text-white hover:bg-red-500"
            )}
          >
            Reject
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
