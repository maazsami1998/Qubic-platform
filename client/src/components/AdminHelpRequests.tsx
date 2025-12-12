import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useTheme } from "@/hooks/useTheme";
import { toast } from "@/hooks/use-toast";
import { Eye } from "lucide-react";

import { getHelpRequestsAdmin } from "@/api/help";

interface HelpRequest {
  id: string;
  name: string;
  email: string;
  description: string;
  user_id: string;
  createdAt: string;
  updatedAt: string;
}

export default function AdminHelpRequests() {
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [loading, setLoading] = useState(false);

  const [selected, setSelected] = useState<HelpRequest | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await getHelpRequestsAdmin();

        const mapped = data.map((h: any) => ({
          id: h._id,
          name: h.name,
          email: h.email,
          description: h.description,
          user_id: h.user_id?._id || h.user_id || "",
          createdAt: h.createdAt,
          updatedAt: h.updatedAt,
        }));

        setRequests(mapped);
      } catch (err: any) {
        toast({
          title: "Failed to load help requests",
          description: err.message,
          variant: "destructive",
        });
        setMessage("Failed to load help requests");
        setMessageType("error");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // auto hide message
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(null), 3000);
    return () => clearTimeout(t);
  }, [message]);

  return (
    <div className="space-y-4 md:space-y-6">
      <Card
        className={cn(
          "backdrop-blur-md transition-all duration-200",
          isLight ? "bg-[#FEF8E8] border-[#302A36]/20" : "bg-[#302A36] border-[#00D4FF]/20"
        )}
      >
        <CardHeader className="pb-3 md:pb-6">
          <CardTitle
            className={cn(
              "text-xl md:text-2xl font-bold transition-colors duration-200",
              isLight ? "text-[#302A36]" : "text-[#23FFFF]"
            )}
          >
            Help Requests
          </CardTitle>

          {message && (
            <div
              className={cn(
                "mt-2 p-2 rounded text-sm",
                messageType === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
              )}
            >
              {message}
            </div>
          )}
        </CardHeader>

        <CardContent className="p-0 md:p-6">
          <div className="overflow-x-auto">
            {loading ? (
              <p className="text-center py-6">Loading...</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow
                    className={cn(
                      "border-b",
                      isLight ? "border-[#302A36]/20" : "border-gray-700"
                    )}
                  >
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {requests.length ? (
                    requests.map((r) => (
                      <TableRow
                        key={r.id}
                        className={cn(
                          "border-b transition-colors",
                          isLight
                            ? "border-[#302A36]/10 hover:bg-[#e6e0d0]"
                            : "border-gray-800/50 hover:bg-gray-800/30"
                        )}
                      >
                        <TableCell className="font-medium">{r.name}</TableCell>
                        <TableCell className="max-w-xs truncate">{r.email}</TableCell>
                        <TableCell className="max-w-xs truncate">{r.description}</TableCell>
                        <TableCell>{new Date(r.createdAt).toLocaleDateString()}</TableCell>

                        <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelected(r);
                              setDialogOpen(true);
                            }}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="text-center py-6 text-gray-500"
                      >
                        No help requests found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>

      {/* View Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent
          className={cn(
            "sm:max-w-md rounded-xl",
            isLight ? "bg-[#FEF8E8] text-[#302A36]" : "bg-[#1F2937] text-white"
          )}
        >
          <DialogHeader>
            <DialogTitle>Help Request Details</DialogTitle>
          </DialogHeader>

          {selected && (
            <div className="space-y-3">
              <p><strong>Name:</strong> {selected.name}</p>
              <p><strong>Email:</strong> {selected.email}</p>
              <p><strong>Description:</strong> {selected.description}</p>
              <p><strong>User ID:</strong> {selected.user_id}</p>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
