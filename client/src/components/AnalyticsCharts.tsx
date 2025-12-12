import { useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/lib/utils";

declare global {
  interface Window {
    Chart: any;
  }
}

interface ChartsProps {
  performance: {
    weeklyAverage: number;
    bestWeek: number;
    consistency: number;
    streak: number;
    monthlyProgress: {
      current: number;
      target: number;
      percentage: number;
    };
  };
  showDetailed?: boolean;
}

export default function AnalyticsCharts({ performance, showDetailed = false }: ChartsProps) {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const trendChartRef = useRef<HTMLCanvasElement>(null);
  const typesChartRef = useRef<HTMLCanvasElement>(null);
  const detailedChartRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/chart.js";
    script.onload = () => initCharts();
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, [theme, performance]);

  const initCharts = () => {
    if (!window.Chart) return;

    // Contribution Trend Chart (Weekly)
    if (trendChartRef.current && performance) {
      const weeks = ["Week 1", "Week 2", "Week 3", "Week 4"];
      const data = [
        performance.weeklyAverage,
        performance.bestWeek,
        performance.consistency,
        performance.streak,
      ];

      new window.Chart(trendChartRef.current, {
        type: "line",
        data: {
          labels: weeks,
          datasets: [
            {
              label: t("your.points"),
              data,
              borderColor: "#00D4FF",
              backgroundColor: "rgba(0, 212, 255, 0.1)",
              tension: 0.4,
              fill: true,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              labels: { color: theme === "light" ? "#302A36" : "#FFFFFF" },
            },
          },
          scales: {
            y: { ticks: { color: theme === "light" ? "#302A36" : "#A5A5A5" } },
            x: { ticks: { color: theme === "light" ? "#302A36" : "#A5A5A5" } },
          },
        },
      });
    }

    // Contribution Types Chart (Monthly Progress)
    if (typesChartRef.current && performance) {
      const { current, target } = performance.monthlyProgress;
      new window.Chart(typesChartRef.current, {
        type: "doughnut",
        data: {
          labels: [t("current.points"), t("remaining.points")],
          datasets: [
            {
              data: [current, Math.max(0, target - current)],
              backgroundColor: ["#00D4FF", "#F3F3F3"],
              borderWidth: 0,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: "bottom",
              labels: {
                color: theme === "light" ? "#302A36" : "#FFFFFF",
              },
            },
          },
        },
      });
    }

    // Detailed Bar Chart
    if (detailedChartRef.current && showDetailed && performance) {
      const weeks = ["Week 1", "Week 2", "Week 3", "Week 4"];
      new window.Chart(detailedChartRef.current, {
        type: "bar",
        data: {
          labels: weeks,
          datasets: [
            {
              label: t("your.points"),
              data: [
                performance.weeklyAverage,
                performance.bestWeek,
                performance.consistency,
                performance.streak,
              ],
              backgroundColor: "rgba(0, 212, 255, 0.8)",
              borderColor: "#00D4FF",
              borderWidth: 1,
            },
            {
              label: t("community.average"),
              data: [100, 80, 90, 85], // static for now; can fetch if API provides
              backgroundColor: "rgba(123, 44, 191, 0.8)",
              borderColor: "#7B2CBF",
              borderWidth: 1,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              labels: { color: theme === "light" ? "#302A36" : "#FFFFFF" },
            },
          },
          scales: {
            y: { ticks: { color: theme === "light" ? "#302A36" : "#A5A5A5" } },
            x: { ticks: { color: theme === "light" ? "#302A36" : "#A5A5A5" } },
          },
        },
      });
    }
  };

  if (showDetailed) return <canvas ref={detailedChartRef}></canvas>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
      <Card
        className={cn(
          "backdrop-blur-md transition-all duration-200",
          theme === "light" ? "bg-[#FEF8E8] border-[#00D4FF]/20" : "bg-[#302A36] border-[#00D4FF]/20"
        )}
      >
        <CardHeader className="pb-3 md:pb-6">
          <CardTitle
            className={cn(
              "text-lg md:text-xl  font-heading transition-colors duration-200",
              theme === "light" ? "text-[#302A36]" : "text-[#23FFFF]"
            )}
          >
            {t("your.contribution.trend")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-48 md:h-64">
            <canvas ref={trendChartRef}></canvas>
          </div>
        </CardContent>
      </Card>

      <Card
        className={cn(
          "backdrop-blur-md transition-all duration-200",
          theme === "light" ? "bg-[#FEF8E8] border-[#7B2CBF]/20" : "bg-[#302A36] border-[#7B2CBF]/20"
        )}
      >
        <CardHeader className="pb-3 md:pb-6">
          <CardTitle
            className={cn(
              "text-lg md:text-xl  font-heading transition-colors duration-200",
              theme === "light" ? "text-[#302A36]" : "text-[#23FFFF]"
            )}
          >
            {t("contribution.types")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-48 md:h-64">
            <canvas ref={typesChartRef}></canvas>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
