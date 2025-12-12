import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/lib/utils";
import { getMyPerformanceAnalytics } from "@/api/contributionDetails";
import AnalyticsCharts from "./AnalyticsCharts";

interface MonthlyProgress {
  current: number;
  target: number;
  percentage: number;
}

interface PerformanceData {
  weeklyAverage: number;
  bestWeek: number;
  consistency: number;
  streak: number;
  monthlyProgress: MonthlyProgress;
}

export default function Analytics() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isLight = theme === "light";

  const [performance, setPerformance] = useState<PerformanceData | null>(null);

  useEffect(() => {
    const fetchPerformance = async () => {
      try {
        const res = await getMyPerformanceAnalytics();
        setPerformance(res);
      } catch (error) {
        console.error("Failed to load performance analytics:", error);
      }
    };
    fetchPerformance();
  }, []);

  return (
    <div className="space-y-4 md:space-y-6">
      <Card
        className={cn(
          "backdrop-blur-md transition-all duration-200",
          isLight
            ? "bg-[#FEF8E8] border-[#302A36]/20"
            : "bg-[#302A36] border-[#00D4FF]/20"
        )}
      >
        <CardHeader className="pb-3 md:pb-6">
          <CardTitle
            className={cn(
              "text-lg md:text-xl font-semibold font-heading transition-colors duration-200",
              isLight ? "text-[#302A36]" : "text-[#23FFFF]"
            )}
          >
            {t("your.performance")}
          </CardTitle>
        </CardHeader>

        <CardContent>
          {!performance && (
            <p className={cn(isLight ? "text-[#302A36]" : "text-[#FEF8E8]")}>
              {t("loading")}
            </p>
          )}

          {performance && (
            <div className="space-y-3 md:space-y-4">
              <div className="flex justify-between items-center">
                <span className={cn(isLight ? "text-[#302A36]" : "text-[#FEF8E8]")}>
                  {t("weekly.average")}
                </span>
                <span className="font-bold text-[#00D4FF]">
                  {performance.weeklyAverage} {t("points.unit")}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className={cn(isLight ? "text-[#302A36]" : "text-[#FEF8E8]")}>
                  {t("best.week")}
                </span>
                <span className="font-bold text-green-400">
                  {performance.bestWeek} {t("points.unit")}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className={cn(isLight ? "text-[#302A36]" : "text-[#FEF8E8]")}>
                  {t("consistency.score")}
                </span>
                <span className="font-bold text-[#7B2CBF]">
                  {performance.consistency}%
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className={cn(isLight ? "text-[#302A36]" : "text-[#FEF8E8]")}>
                  {t("total.streak")}
                </span>
                <span className="font-bold text-yellow-400">
                  {performance.streak} {t("days.unit")}
                </span>
              </div>

              <div className="mt-4">
                <span
                  className={cn(
                    "font-semibold",
                    isLight ? "text-[#302A36]" : "text-[#FEF8E8]"
                  )}
                >
                  Monthly Progress
                </span>

                <div className="flex justify-between mt-1 mb-1 text-sm md:text-base">
                  <span className={cn(isLight ? "text-[#302A36]" : "text-[#FEF8E8]")}>
                    Current Points: {performance.monthlyProgress.current} /
                    {performance.monthlyProgress.target}
                  </span>

                  <span className="font-bold text-[#7B2CBF]">
                    {performance.monthlyProgress.percentage}%
                  </span>
                </div>

                <div className="h-2 md:h-3 w-full bg-gray-300 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#00D4FF] rounded-full transition-all duration-500"
                    style={{ width: `${performance.monthlyProgress.percentage}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card
        className={cn(
          "backdrop-blur-md transition-all duration-200",
          isLight
            ? "bg-[#FEF8E8] border-[#302A36]/20"
            : "bg-[#302A36] border-[#00D4FF]/20"
        )}
      >
        <CardHeader className="pb-3 md:pb-6">
          <CardTitle
            className={cn(
              "text-lg md:text-xl font-semibold flex items-center font-heading transition-colors duration-200",
              isLight ? "text-[#302A36]" : "text-[#23FFFF]"
            )}
          >
            <TrendingUp className="h-4 w-4 md:h-5 md:w-5 mr-2" />
            {t("detailed.analytics")}
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="h-64 md:h-80">
            {performance && (
              <AnalyticsCharts performance={performance} showDetailed />
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
