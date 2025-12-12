import { useEffect, useRef } from "react";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/hooks/useLanguage";

declare global {
  interface Window {
    Chart: any;
  }
}

interface ChartsProps {
  showDetailed?: boolean;
  data?: {
    totalContributions: number;
    totalAmbassadors: number;
    pendingContributions: number;
  };
}

export default function ReportsCharts({ showDetailed = false, data }: ChartsProps) {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const detailedChartRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/chart.js";
    script.onload = () => initCharts();
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, [theme, data]);

  const initCharts = () => {
    if (!window.Chart || !detailedChartRef.current || !data) return;

    new window.Chart(detailedChartRef.current, {
      type: "bar",
      data: {
        labels: [
          "Total Contributions",
          "Total Ambassadors",
          "Pending Reviews",
        ],
        datasets: [
          {
            label: "Reports Summary",
            data: [
              data.totalContributions,
              data.totalAmbassadors,
              data.pendingContributions,
            ],
            backgroundColor: [
              "rgba(0, 212, 255, 0.8)",
              "rgba(16, 185, 129, 0.8)",
              "rgba(245, 158, 11, 0.8)",
            ],
            borderColor: ["#00D4FF", "#10B981", "#F59E0B"],
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: theme === "light" ? "#302A36" : "#FFFFFF",
            },
          },
        },
        scales: {
          y: {
            ticks: {
              color: theme === "light" ? "#302A36" : "#A5A5A5",
            },
            grid: {
              color:
                theme === "light"
                  ? "rgba(48,42,54,0.1)"
                  : "rgba(165,165,165,0.1)",
            },
          },
          x: {
            ticks: {
              color: theme === "light" ? "#302A36" : "#A5A5A5",
            },
            grid: {
              color:
                theme === "light"
                  ? "rgba(48,42,54,0.1)"
                  : "rgba(165,165,165,0.1)",
            },
          },
        },
      },
    });
  };

  return <canvas ref={detailedChartRef}></canvas>;
}
