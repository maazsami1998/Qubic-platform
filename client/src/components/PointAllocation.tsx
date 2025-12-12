import { useState, useEffect } from "react";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Coins } from "lucide-react";
import {
  getAllContributions,
  updateContributionPoints,
} from "@/api/contributionDetails";

export default function PointAllocation() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isLight = theme === "light";

  const [points, setPoints] = useState<{ [key: string]: number }>({});
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch contributions
  useEffect(() => {
    const fetchContributions = async () => {
      try {
        setLoading(true);
        const contributions = await getAllContributions();
        // Normalize _id to id for frontend - show all contributions
        const allContributions = contributions.map(c => ({ ...c, id: c._id }));
        setData(allContributions);
      } catch (err) {
        console.error("Failed to fetch contributions:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchContributions();
  }, []);

  // Allocate points
  const handleAllocate = async (id: string) => {
    const value = points[id];
    if (value === undefined || value <= 0) {
      alert("Enter valid points.");
      return;
    }

    try {
      const contribution = data.find(d => d.id === id);
      const newTotalPoints = (contribution?.points || 0) + value;
      
      // Update points via API
      const updated = await updateContributionPoints(id, newTotalPoints);
      
      // Update local state
      setData(prev =>
        prev.map(c => (c.id === id ? { ...updated, id: updated._id } : c))
      );
      
      // Reset input
      setPoints({ ...points, [id]: 0 });
      
      alert(`Allocated ${value} points to ${contribution?.ambassador_id?.name || "Ambassador"}`);
    } catch (err) {
      console.error("Failed to allocate points:", err);
      alert("Failed to allocate points. Please try again.");
    }
  };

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
          <div className="flex items-center justify-between">
            <CardTitle
              className={cn(
                "text-xl md:text-2xl font-bold flex items-center font-heading transition-colors duration-200",
                isLight ? "text-[#302A36]" : "text-[#23FFFF]"
              )}
            >
              <Coins className="h-5 w-5 mr-2" />
              Point Allocation
            </CardTitle>
          </div>
        </CardHeader>

        <CardContent className="p-0 md:p-6">
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-4 text-center">Loading...</div>
            ) : data.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                No contributions found.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow
                    className={cn(
                      "border-b transition-colors duration-200",
                      isLight ? "border-[#302A36]/20" : "border-gray-700"
                    )}
                  >
                    <TableHead className={cn("px-3 md:px-6 text-sm md:text-base font-medium", isLight ? "text-[#302A36]" : "text-[#FEFBEB]")}>
                      Ambassador
                    </TableHead>
                    <TableHead className={cn("px-3 md:px-6 text-sm md:text-base font-medium", isLight ? "text-[#302A36]" : "text-[#FEFBEB]")}>
                      Contribution Type
                    </TableHead>
                    <TableHead className={cn("px-3 md:px-6 text-sm md:text-base font-medium", isLight ? "text-[#302A36]" : "text-[#FEFBEB]")}>
                      Submission URL
                    </TableHead>
                    <TableHead className={cn("px-3 md:px-6 text-sm md:text-base font-medium text-center", isLight ? "text-[#302A36]" : "text-[#FEFBEB]")}>
                      Current Points
                    </TableHead>
                    <TableHead className={cn("px-3 md:px-6 text-sm md:text-base font-medium text-center", isLight ? "text-[#302A36]" : "text-[#FEFBEB]")}>
                      Add Points
                    </TableHead>
                    <TableHead className={cn("px-3 md:px-6 text-sm md:text-base font-medium text-right", isLight ? "text-[#302A36]" : "text-[#FEFBEB]")}>
                      Action
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {data.map((contribution) => (
                    <TableRow
                      key={contribution.id}
                      className={cn(
                        "border-b transition-colors duration-200",
                        isLight
                          ? "border-[#302A36]/10 hover:bg-[#e6e0d0]"
                          : "border-gray-800/50 hover:bg-gray-800/30"
                      )}
                    >
                      <TableCell className="px-3 md:px-6 font-medium">
                        {contribution.ambassador_id?.name || "N/A"}
                      </TableCell>
                      <TableCell className="px-3 md:px-6 ">
                        {contribution.contribution_type_id?.name || "N/A"}
                      </TableCell>
                      <TableCell className="px-3 md:px-6 text-blue-500 truncate max-w-[150px] md:max-w-[250px]">
                         <a href={contribution.submission_url} target="_blank" rel="noopener noreferrer">
                          {contribution.submission_url}
                        </a>
                      </TableCell>
                      <TableCell className="px-3 md:px-6 text-center font-semibold">
                        {contribution.points || 0}
                      </TableCell>
                      <TableCell className="px-3 md:px-6 text-center">
                        <Input
                          type="number"
                          value={points[contribution.id] || ""}
                          onChange={(e) =>
                            setPoints({ ...points, [contribution.id]: Number(e.target.value) })
                          }
                          placeholder="0"
                          min="0"
                          className={cn(
                            "w-24 text-center",
                            isLight
                              ? "bg-white border-[#302A36]/30"
                              : "bg-[#1F2937] border-[#00D4FF]/30 text-white"
                          )}
                        />
                      </TableCell>
                      <TableCell className="px-3 md:px-6 text-right">
                        <Button
                          size="sm"
                          onClick={() => handleAllocate(contribution.id)}
                          className={cn(
                            "px-4 py-2 font-medium",
                            isLight
                              ? "bg-[#302A36]/10 text-[#302A36] border border-[#302A36]/30 hover:bg-[#302A36]/20"
                              : "bg-[#00D4FF]/20 text-[#00D4FF] border border-[#00D4FF]/30 hover:bg-[#00D4FF]/30"
                          )}
                        >
                          Allocate
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}