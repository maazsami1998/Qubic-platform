import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { BarChart3, User, Medal, Star, TrendingUp, TrendingDown } from "lucide-react";
import Charts from "./Charts";
import RecentActivity from "./RecentActivity";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/lib/utils";
import { getMyContributionStats } from "@/api/contributionDetails";

export default function DashboardStats() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  
  // Check if user is logged in by checking for token
  const isAuthenticated = !!localStorage.getItem("token");
  
  const { data: statsData, isLoading, error } = useQuery({
    queryKey: ['contribution-stats'],
    queryFn: getMyContributionStats,
    enabled: isAuthenticated, // Use token check instead of user object
    retry: 1,
    staleTime: 30000, // 30 seconds
  });

  // Debug logging
  console.log('Dashboard Stats - Authenticated:', isAuthenticated);
  console.log('Dashboard Stats - Loading:', isLoading);
  console.log('Dashboard Stats - Data:', statsData);
  console.log('Dashboard Stats - Error:', error);

  if (isLoading) {
    return (
      <div className="space-y-4 md:space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className={cn(
              "backdrop-blur-md animate-pulse transition-all duration-200 transform hover:scale-[1.02]",
              theme === "light" 
                ? "bg-[#FEF8E8] border-[#302A36]/20" 
                : "bg-[#302A36] border-[#00D4FF]/20"
            )}>
              <CardContent className="p-4 md:p-6">
                <div className={cn(
                  "h-12 md:h-16 rounded",
                  theme === "light" ? "bg-[#302A36]/10" : "bg-gray-800/50"
                )}></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="space-y-4 md:space-y-6">
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
          <p className="text-red-500">Error loading stats: {error.message}</p>
        </div>
      </div>
    );
  }

  // Show no data state
  if (!statsData) {
    return (
      <div className="space-y-4 md:space-y-6">
        <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
          <p className="text-yellow-500">No stats data available</p>
        </div>
      </div>
    );
  }

  // Calculate percentage change from last week to this week
  const lastWeekCount = statsData?.lastWeek.totalContributions || 0;
  const thisWeekCount = statsData?.thisWeek.totalContributions || 0;
  const weeklyChange = lastWeekCount === 0 
    ? (thisWeekCount > 0 ? 100 : 0) 
    : Math.round(((thisWeekCount - lastWeekCount) / lastWeekCount) * 100);

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {/* Total Contributions (All Time) */}
        <Card className={cn(
          "transition-all duration-200 transform hover:scale-[1.02] hover:shadow-lg",
          theme === "light" 
            ? "bg-[#FEF8E8] border-[#00D4FF]/20" 
            : "bg-gray-900/50 border-[#7B2CBF]/20"
        )}>
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className={cn(
                  "text-xs md:text-sm transition-colors duration-200",
                  theme === "light" ? "text-[#302A36]" : "text-[#FEF8E8]"
                )}>
                  {t('total.contributions')}
                </p>
                <h3 className="text-2xl md:text-3xl font-bold text-[#00D4FF]">
                  {statsData?.ranking.myTotalContributions?.toLocaleString() || '0'}
                </h3>
              </div>
              <div className="text-[#00D4FF] text-xl md:text-2xl">
                <BarChart3 className="h-6 w-6 md:h-8 md:w-8" />
              </div>
            </div>
            <div className={cn(
              "mt-3 md:mt-4 text-xs md:text-sm",
              weeklyChange >= 0 ? "text-green-400" : "text-red-400"
            )}>
              {weeklyChange >= 0 ? (
                <TrendingUp className="inline h-3 w-3 md:h-4 md:w-4 mr-1" />
              ) : (
                <TrendingDown className="inline h-3 w-3 md:h-4 md:w-4 mr-1" />
              )}
              {weeklyChange >= 0 ? '+' : ''}{weeklyChange}% from last week
            </div>
          </CardContent>
        </Card>

        {/* This Week Contributions */}
        <Card className={cn(
          "backdrop-blur-md transition-all duration-200 transform hover:scale-[1.02] hover:shadow-lg",
          theme === "light" 
            ? "bg-[#FEF8E8] border-[#7B2CBF]/20" 
            : "bg-gray-900/50 border-[#7B2CBF]/20"
        )}>
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className={cn(
                  "text-xs md:text-sm transition-colors duration-200",
                  theme === "light" ? "text-[#302A36]" : "text-[#FEF8E8]"
                )}>
                  This Week
                </p>
                <h3 className="text-2xl md:text-3xl font-bold text-[#7B2CBF]">
                  {statsData?.thisWeek.totalContributions || 0}
                </h3>
              </div>
              <div className="text-[#7B2CBF] text-xl md:text-2xl">
                <User className="h-6 w-6 md:h-8 md:w-8" />
              </div>
            </div>
            <div className="mt-3 md:mt-4 text-xs md:text-sm text-gray-400">
              Last week: {statsData?.lastWeek.totalContributions || 0}
            </div>
          </CardContent>
        </Card>

        {/* Your Rank */}
        <Card className={cn(
          "backdrop-blur-md transition-all duration-200 transform hover:scale-[1.02] hover:shadow-lg",
          theme === "light" 
            ? "bg-[#FEF8E8] border-green-500/20" 
            : "bg-gray-900/50 border-green-500/20"
        )}>
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className={cn(
                  "text-xs md:text-sm transition-colors duration-200",
                  theme === "light" ? "text-[#302A36]" : "text-[#FEF8E8]"
                )}>
                  {t('rank')}
                </p>
                <h3 className="text-2xl md:text-3xl font-bold text-green-400">
                  {statsData?.ranking.myRank ? `#${statsData.ranking.myRank}` : 'N/A'}
                </h3>
              </div>
              <div className="text-green-400 text-xl md:text-2xl">
                <Medal className="h-6 w-6 md:h-8 md:w-8" />
              </div>
            </div>
            <div className="mt-3 md:mt-4 text-xs md:text-sm text-gray-400">
              Out of {statsData?.ranking.totalAmbassadors || 0} ambassadors
            </div>
          </CardContent>
        </Card>

        {/* Total Points This Week */}
        <Card className={cn(
          "backdrop-blur-md transition-all duration-200 transform hover:scale-[1.02] hover:shadow-lg",
          theme === "light" 
            ? "bg-[#FEF8E8] border-yellow-500/20" 
            : "bg-gray-900/50 border-yellow-500/20"
        )}>
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className={cn(
                  "text-xs md:text-sm transition-colors duration-200",
                  theme === "light" ? "text-[#302A36]" : "text-[#FEF8E8]"
                )}>
                  Points This Week
                </p>
                <h3 className="text-2xl md:text-3xl font-bold text-yellow-400">
                  {statsData?.thisWeek.totalPoints || 0}
                </h3>
              </div>
              <div className="text-yellow-400 text-xl md:text-2xl">
                <Star className="h-6 w-6 md:h-8 md:w-8" />
              </div>
            </div>
            <div className="mt-3 md:mt-4 text-xs md:text-sm text-green-400">
              <TrendingUp className="inline h-3 w-3 md:h-4 md:w-4 mr-1" />
              From approved contributions
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <Charts />

      {/* Recent Activity */}
      <RecentActivity />
    </div>
  );
}