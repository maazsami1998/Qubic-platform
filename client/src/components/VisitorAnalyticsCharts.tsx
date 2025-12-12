import { useEffect, useRef } from 'react';
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/hooks/useLanguage";

declare global {
  interface Window {
    Chart: any;
  }
}

interface ChartsProps {
  data?: any[];
}

export default function VisitorAnalyticsCharts({ data = [] }: ChartsProps) {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<any>(null);

  useEffect(() => {
    if (!data.length) return;

    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/chart.js";
    script.onload = () => {
      initializeChart();
    };

    document.head.appendChild(script);

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
      document.head.removeChild(script);
    };
  }, [theme, data]);

  const initializeChart = () => {
    if (!window.Chart) return;
    if (!chartRef.current) return;

    const labels = data.map(a => a.name);
    const contributions = data.map(a => a.totalContributions);

    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    chartInstance.current = new window.Chart(chartRef.current, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: t("points"),
            data: contributions,
            borderColor: "#00D4FF",
            backgroundColor: "rgba(0, 212, 255, 0.1)",
            tension: 0.4,
            fill: true
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: theme === "light" ? "#302A36" : "#FFFFFF",
              font: { size: 12 }
            }
          }
        },
        scales: {
          y: {
            ticks: {
              color: theme === "light" ? "#302A36" : "#A5A5A5"
            },
            grid: {
              color: theme === "light" ? "rgba(48,42,54,0.1)" : "rgba(165,165,165,0.1)"
            }
          },
          x: {
            ticks: {
              color: theme === "light" ? "#302A36" : "#A5A5A5"
            },
            grid: {
              color: theme === "light" ? "rgba(48,42,54,0.1)" : "rgba(165,165,165,0.1)"
            }
          }
        }
      }
    });
  };

  return (
    <div className="h-64 md:h-80 w-full">
      <canvas ref={chartRef}></canvas>
    </div>
  );
}
