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
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Search, Eye, CheckCircle, XCircle, ClipboardList } from "lucide-react";
import ContributionDetails from "./ContributionDetails";
import {
  getAllContributions,
  updateContributionStatus,
  deleteContribution,
} from "@/api/contributionDetails";

export default function ReviewQueue() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isLight = theme === "light";

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedContribution, setSelectedContribution] = useState<any>(null);
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // NEW: Rejection dialog state
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [contributionToReject, setContributionToReject] = useState<string | null>(null);

  useEffect(() => {
    const fetchContributions = async () => {
      try {
        setLoading(true);
        const contributions = await getAllContributions();
        setData(contributions.map(c => ({ ...c, id: c._id })));
      } catch (err) {
        console.error("Failed to fetch contributions:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchContributions();
  }, []);

  const filteredData = data.filter(
    (item) =>
      (filter === "all" || item.status.toLowerCase() === filter.toLowerCase()) &&
      item.ambassador_id?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const handleStatusChange = async (id: string, status: "pending" | "approved" | "rejected", reason?: string) => {
    try {
      const updated = await updateContributionStatus(id, status, reason);
      setData(prev =>
        prev.map(c => (c.id === id ? { ...updated, id: updated._id } : c))
      );
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  // NEW: Handle reject button click
  const handleRejectClick = (id: string) => {
    setContributionToReject(id);
    setRejectionReason("");
    setRejectDialogOpen(true);
  };

  // NEW: Handle rejection submission
  const handleRejectSubmit = async () => {
    if (!contributionToReject || !rejectionReason.trim()) {
      alert("Please provide a rejection reason");
      return;
    }
    
    await handleStatusChange(contributionToReject, "rejected", rejectionReason);
    setRejectDialogOpen(false);
    setContributionToReject(null);
    setRejectionReason("");
  };

  const handleCloseModal = () => setSelectedContribution(null);

  if (selectedContribution) {
    return (
      <ContributionDetails
        contribution={selectedContribution}
        onBack={handleCloseModal}
      />
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <Card
        className={cn(
          "backdrop-blur-md transition-all duration-200",
          isLight ? "bg-[#FEF8E8] border-[#302A36]/20" : "bg-[#302A36] border-[#00D4FF]/20"
        )}
      >
        <CardHeader className="pb-3 md:pb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-3 md:space-y-0">
            <CardTitle
              className={cn(
                "text-xl md:text-2xl font-bold flex items-center font-heading transition-colors duration-200",
                isLight ? "text-[#302A36]" : "text-[#23FFFF]"
              )}
            >
              <ClipboardList className="h-5 w-5 md:h-6 md:w-6 mr-2" />
              Review Queue
            </CardTitle>

            <div className="flex space-x-2">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder={t("search") || "Search Ambassador..."}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={cn(
                    "border rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 transition-all",
                    isLight
                      ? "bg-white border-[#302A36]/20 focus:ring-[#302A36]/40"
                      : "bg-[#1F2937] border-[#00D4FF]/20 focus:ring-[#00D4FF]/40 text-white"
                  )}
                />
              </div>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className={cn(
                  "border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 transition-all",
                  isLight
                    ? "bg-white border-[#302A36]/20 focus:ring-[#302A36]/40"
                    : "bg-[#1F2937] border-[#00D4FF]/20 focus:ring-[#00D4FF]/40 text-white"
                )}
              >
                <option value="all">All</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0 md:p-6">
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-4 text-center">Loading...</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow
                    className={cn(
                      "border-b transition-colors duration-200",
                      isLight ? "border-[#302A36]/20" : "border-gray-700"
                    )}
                  >
                    {["ID", "Ambassador", "Contribution Type", "Submission URL", "Date", "Status", "Actions"].map(head => (
                      <TableHead key={head} className={cn("text-sm md:text-base font-medium px-3 md:px-6", isLight ? "text-[#302A36]" : "text-[#FEFBEB]")}>
                        {head}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {filteredData.map(item => (
                    <TableRow
                      key={item.id}
                      className={cn(
                        "border-b transition-colors duration-200",
                        isLight
                          ? "border-[#302A36]/10 hover:bg-[#e6e0d0]"
                          : "border-gray-800/50 hover:bg-gray-800/30"
                      )}
                    >
                      <TableCell className="px-3 md:px-6 font-medium">{item.id}</TableCell>
                      <TableCell className="px-3 md:px-6 font-medium">{item.ambassador_id?.name || "N/A"}</TableCell>
                      <TableCell className="px-3 md:px-6">{item.contribution_type_id?.name || "N/A"}</TableCell>
                      <TableCell className="px-3 md:px-6 text-blue-500 truncate max-w-[150px] md:max-w-[250px]">
                        <a href={item.submission_url} target="_blank" rel="noopener noreferrer">
                          {item.submission_url}
                        </a>
                      </TableCell>
                      <TableCell className="px-3 md:px-6">{new Date(item.date).toLocaleDateString()}</TableCell>
                      <TableCell className={cn("px-3 md:px-6 font-medium",
                        item.status === "pending" ? "text-yellow-500" :
                        item.status === "approved" ? "text-green-500" : "text-red-500"
                      )}>
                        {item.status}
                      </TableCell>
                      <TableCell className="px-3 md:px-6 text-right space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setSelectedContribution({
                              ambassador: item.ambassador_id?.name || "N/A",
                              community: item.ambassador_id?.community || "N/A",
                              date: new Date(item.date).toLocaleDateString(),
                              submissionUrl: item.submission_url,
                              description: item.description || "N/A",
                              status: item.status,
                              rejection_reason: item.rejection_reason, // NEW
                              id: item.id,
                            })
                          }
                          className={cn(isLight ? "text-blue-600 hover:bg-blue-100" : "text-blue-400 hover:bg-gray-700")}
                        >
                          <Eye className="h-4 w-4 mr-1" /> View
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleStatusChange(item.id, "approved")}
                          className={cn(isLight ? "text-green-600 hover:bg-green-100" : "text-green-400 hover:bg-gray-700")}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" /> Approve
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRejectClick(item.id)} // CHANGED
                          className={cn(isLight ? "text-red-600 hover:bg-red-100" : "text-red-400 hover:bg-gray-700")}
                        >
                          <XCircle className="h-4 w-4 mr-1" /> Reject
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

      {/* NEW: Rejection Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent className={cn(
          isLight ? "bg-white" : "bg-[#302A36] text-white"
        )}>
          <DialogHeader>
            <DialogTitle>Reject Contribution</DialogTitle>
            <DialogDescription className={cn(isLight ? "text-gray-600" : "text-gray-400")}>
              Please provide a reason for rejecting this contribution.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Enter rejection reason..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            className={cn(
              "min-h-[100px]",
              isLight 
                ? "bg-white border-gray-300" 
                : "bg-[#1F2937] border-gray-600 text-white"
            )}
          />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRejectDialogOpen(false)}
              className={cn(isLight ? "border-gray-300" : "border-gray-600")}
            >
              Cancel
            </Button>
            <Button
              onClick={handleRejectSubmit}
              className={cn(
                isLight 
                  ? "bg-red-600 hover:bg-red-700 text-white" 
                  : "bg-red-500 hover:bg-red-600 text-white"
              )}
            >
              Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}