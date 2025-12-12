import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, TrendingUp } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/lib/utils";
import ReportsCharts from "./ReportsCharts";

import {
  getTotalAmbassadors,
  getTotalContributions,
  getPendingContributions,
} from "@/api/analytics";

export default function Reports() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isLight = theme === "light";

  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({
    totalContributions: 0,
    totalAmbassadors: 0,
    pendingContributions: 0,
  });

  const load = async () => {
    try {
      const [total, ambassadors, pending] = await Promise.all([
        getTotalContributions(),
        getTotalAmbassadors(),
        getPendingContributions(),
      ]);

      setSummary({
        totalContributions: total,
        totalAmbassadors: ambassadors,
        pendingContributions: pending,
      });
    } catch (err) {
      console.error("Analytics load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return <p className="text-center text-gray-400">Loading...</p>;
  }

  const summaryMetrics = [
    { label: "Total Contributions", value: summary.totalContributions, color: "text-[#00D4FF]" },
    { label: "Total Ambassadors", value: summary.totalAmbassadors, color: "text-green-400" },
    { label: "Pending Reviews", value: summary.pendingContributions, color: "text-yellow-400" },
  ];

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <Card
        className={cn(
          "backdrop-blur-md",
          isLight ? "bg-[#FEF8E8]" : "bg-[#302A36]"
        )}
      >
        <CardHeader>
          <CardTitle
            className={cn(
              "text-xl flex items-center font-heading",
              isLight ? "text-[#302A36]" : "text-[#23FFFF]"
            )}
          >
            <BarChart3 className="h-5 w-5 mr-2" />
            Reports & Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className={isLight ? "text-[#302A36]" : "text-gray-300"}>
            Overview of ambassador activity and contribution trends.
          </p>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {summaryMetrics.map((metric, index) => (
          <Card
            key={index}
            className={cn(
              "backdrop-blur-md",
              isLight ? "bg-[#FEF8E8]" : "bg-[#302A36]"
            )}
          >
            <CardContent className="p-4">
              <div className="flex justify-between">
                <span className={isLight ? "text-[#302A36]" : "text-[#FEF8E8]"}>
                  {metric.label}
                </span>
                <span className={`font-bold text-2xl ${metric.color}`}>{metric.value}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <Card
        className={cn(
          "backdrop-blur-md",
          isLight ? "bg-[#FEF8E8]" : "bg-[#302A36]"
        )}
      >
        <CardHeader>
          <CardTitle
            className={cn(
              "text-lg flex items-center font-heading",
              isLight ? "text-[#302A36]" : "text-[#23FFFF]"
            )}
          >
            <TrendingUp className="h-5 w-5 mr-2" />
            Contribution Trends
          </CardTitle>
        </CardHeader>
         <CardContent>
          <div className="h-64 md:h-80">
            <ReportsCharts showDetailed data={summary} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
