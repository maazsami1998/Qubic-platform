import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, TrendingUp } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/lib/utils";
import { getTopAmbassadors, AmbassadorData } from "@/api/myLeaderboard";
import { getMyPerformanceAnalytics } from "@/api/contributionDetails";
import AnalyticsCharts from "./AnalyticsCharts";

export default function Leaderboard() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isLight = theme === "light";

  const [topAmbassadors, setTopAmbassadors] = useState<AmbassadorData[]>([]);
  const [performance, setPerformance] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getTopAmbassadors();
        setTopAmbassadors(data);
      } catch (err) {
        console.error("Failed to fetch leaderboard:", err);
      }
    };

    const fetchPerformance = async () => {
      try {
        const res = await getMyPerformanceAnalytics();
        setPerformance(res);
      } catch (error) {
        console.error("Failed to load analytics:", error);
      }
    };

    fetchData();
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
              "text-xl md:text-2xl font-bold flex items-center font-heading transition-colors duration-200",
              isLight ? "text-[#302A36]" : "text-[#23FFFF]"
            )}
          >
            <Trophy className="h-5 w-5 md:h-6 md:w-6 mr-2" />
            Leaderboard
          </CardTitle>
        </CardHeader>

        <CardContent>
          {/* Top Ambassadors Table */}
          <div className="overflow-x-auto mb-6">
            <table className="w-full text-sm md:text-base">
              <thead>
                <tr
                  className={cn(
                    "text-left border-b",
                    isLight ? "border-[#302A36]/20" : "border-[#00D4FF]/20"
                  )}
                >
                  <th className="py-2">Rank</th>
                  <th>Name</th>
                  <th>Community</th>
                  <th>Country</th>
                  <th>Contributions</th>
                </tr>
              </thead>
              <tbody>
                {topAmbassadors.map((ambassador, index) => (
                  <tr
                    key={ambassador._id}
                    className={cn(
                      "transition-colors duration-200 hover:bg-[#00D4FF]/10",
                      isLight ? "text-[#302A36]" : "text-[#FEF8E8]"
                    )}
                  >
                    <td className="py-2 font-semibold text-[#00D4FF]">
                      #{index + 1}
                    </td>
                    <td>{ambassador.name}</td>
                    <td>{ambassador.community}</td>
                    <td>{ambassador.country}</td>
                    <td className="font-bold">{ambassador.totalContributions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Performance Analytics Charts */}
          <div className="mt-6">
            <div className="flex items-center mb-3">
              <TrendingUp
                className={cn(
                  "h-4 w-4 md:h-5 md:w-5 mr-2",
                  isLight ? "text-[#302A36]" : "text-[#23FFFF]"
                )}
              />
              <h3
                className={cn(
                  "text-lg md:text-xl font-semibold font-heading transition-colors duration-200",
                  isLight ? "text-[#302A36]" : "text-[#23FFFF]"
                )}
              >
                Performance Trends
              </h3>
            </div>

            <div className="h-64 md:h-80">
              {performance ? (
                <AnalyticsCharts performance={performance} showDetailed />
              ) : (
                <p className={cn(isLight ? "text-[#302A36]" : "text-[#FEF8E8]")}>
                  Loading analytics...
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
