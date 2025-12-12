import { useState, useEffect } from "react";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2, Loader2, Info } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useAuthContext } from "@/context/AuthContext";
import { getContributionTypesAdminWise, ContributionType as ApiContributionType } from "@/api/contributionTypes";
import { getMyContributions, createContribution, deleteContribution } from "@/api/contributionDetails";

interface Contribution {
  id: string;
  type: string;
  url: string;
  description: string;
  contribution_type_id: string;
  ambassador_description?: string;
}

const MINIMUM_WORD_COUNT = 100;

const countWords = (text: string): number => {
  return text.trim().split(/\s+/).filter(word => word.length > 0).length;
};

export default function ContributionForm() {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const { user } = useAuthContext();

  const [contributionTypes, setContributionTypes] = useState<ApiContributionType[]>([]);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [form, setForm] = useState({ type: "", url: "", ambassador_description: "" });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  const adminId = user?.role === "ambassador" ? user.admin_id : null;
  const ambassadorWordCount = countWords(form.ambassador_description);
  const isAmbassadorDescValid = ambassadorWordCount >= MINIMUM_WORD_COUNT;
  const selectedType = contributionTypes.find((t) => t.name === form.type);

  useEffect(() => {
    if (!adminId) return;
    const fetchTypes = async () => {
      try {
        const types = await getContributionTypesAdminWise(adminId);
        setContributionTypes(types);
      } catch (err: any) {
        toast({ title: "Failed to load types", description: err.message, variant: "destructive" });
        setMessage("Failed to load contribution types");
        setMessageType("error");
      }
    };
    fetchTypes();
  }, [adminId, toast]);

  useEffect(() => {
    const fetchContributions = async () => {
      setLoading(true);
      try {
        const data = await getMyContributions();
        const formatted = data.map((c: any) => {
          let typeName = "";
          let typeDescription = "";
          
          if (typeof c.contribution_type_id === "object" && c.contribution_type_id) {
            typeName = c.contribution_type_id.name || "";
            typeDescription = c.contribution_type_id.description || "";
          } else {
            const type = contributionTypes.find((t) => t.id === c.contribution_type_id);
            typeName = type?.name || "";
            typeDescription = type?.description || "";
          }

          return {
            id: c.id || c._id,
            type: typeName,
            url: c.submission_url,
            description: typeDescription,
            contribution_type_id: typeof c.contribution_type_id === "object" ? c.contribution_type_id._id || c.contribution_type_id.id : c.contribution_type_id,
            ambassador_description: c.ambassador_description || c.description || "",
          };
        });
        setContributions(formatted);
      } catch (err: any) {
        toast({ title: "Failed to load contributions", description: err.message, variant: "destructive" });
        setMessage("Failed to load contributions");
        setMessageType("error");
      } finally {
        setLoading(false);
      }
    };
    
    if (contributionTypes.length > 0) {
      fetchContributions();
    }
  }, [contributionTypes, toast]);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  const resetForm = () => setForm({ type: "", url: "", ambassador_description: "" });

  const handleSubmit = async () => {
    if (!form.type || !form.url) {
      toast({ title: "Missing fields", variant: "destructive" });
      setMessage("Please fill in all required fields");
      setMessageType("error");
      return;
    }

    if (!isAmbassadorDescValid) {
      toast({ 
        title: "Description too short", 
        description: `Please provide at least ${MINIMUM_WORD_COUNT} words describing your submission`,
        variant: "destructive" 
      });
      setMessage(`Description must be at least ${MINIMUM_WORD_COUNT} words`);
      setMessageType("error");
      return;
    }

    try {
      setCreating(true);
      const selectedType = contributionTypes.find((t) => t.name === form.type);
      if (!selectedType) throw new Error("Invalid contribution type");
      
      const newContribution = await createContribution(
        selectedType.id, 
        form.url,
        form.ambassador_description
      );
      
      const typeName = typeof newContribution.contribution_type_id === "object" 
        ? newContribution.contribution_type_id.name 
        : selectedType.name;
      
      const typeDescription = typeof newContribution.contribution_type_id === "object"
        ? newContribution.contribution_type_id.description
        : selectedType.description;

      setContributions((prev) => [...prev, { 
        id: newContribution.id || newContribution._id,
        type: typeName, 
        url: newContribution.submission_url, 
        description: typeDescription,
        contribution_type_id: selectedType.id,
        ambassador_description: form.ambassador_description,
      }]);
      
      setMessage("Contribution added successfully");
      setMessageType("success");
      resetForm();
      setDialogOpen(false);
    } catch (err: any) {
      toast({ title: "Failed to add contribution", description: err.message, variant: "destructive" });
      setMessage(err.message || "Failed to add contribution");
      setMessageType("error");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this contribution?")) return;
    try {
      await deleteContribution(id);
      setContributions((prev) => prev.filter((c) => c.id !== id));
      setMessage("Contribution deleted successfully");
      setMessageType("success");
    } catch (err: any) {
      toast({ title: "Failed to delete contribution", description: err.message, variant: "destructive" });
      setMessage(err.message || "Failed to delete contribution");
      setMessageType("error");
    }
  };

  return (
    <div className="space-y-4 md:space-y-6">
      <Card className={cn(
        "backdrop-blur-md transition-all duration-200",
        isLight ? "bg-[#FEF8E8] border-[#302A36]/20" : "bg-[#302A36] border-[#00D4FF]/20"
      )}>
        <CardHeader className="pb-3 md:pb-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between space-y-2 md:space-y-0">
            <CardTitle className={cn(
              "text-xl md:text-2xl font-bold flex items-center transition-colors duration-200",
              isLight ? "text-[#302A36]" : "text-[#23FFFF]"
            )}>
              <Plus className="h-5 w-5 md:h-6 md:w-6 mr-2" />
              My Contributions
            </CardTitle>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={() => { resetForm(); setDialogOpen(true); }}
                  className={cn(
                    "flex items-center space-x-2",
                    isLight
                      ? "bg-[#302A36] text-[#FEF8E8] hover:bg-[#4a4350]"
                      : "bg-[#23FFFF] text-[#302A36] hover:bg-[#23FFFF]"
                  )}
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Contribution</span>
                </Button>
              </DialogTrigger>

              <DialogContent className={cn(
                "sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl transition-all",
                isLight ? "bg-[#FEF8E8] text-[#302A36]" : "bg-[#1F2937] text-white"
              )}>
                <DialogHeader>
                  <DialogTitle>Add New Contribution</DialogTitle>
                </DialogHeader>

                <div className="space-y-4 mt-2">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Contribution Type *</label>
                    <Select value={form.type || undefined} onValueChange={(v) => setForm({ ...form, type: v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a type" />
                      </SelectTrigger>
                      <SelectContent>
                        {contributionTypes.map((t) => <SelectItem key={t.id} value={t.name}>{t.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedType && selectedType.description && (
                    <div className={cn(
                      "p-4 rounded-lg border-l-4",
                      isLight 
                        ? "bg-blue-50 border-blue-500 text-blue-900" 
                        : "bg-blue-900/20 border-blue-400 text-blue-100"
                    )}>
                      <div className="flex items-start space-x-2">
                        <Info className="h-5 w-5 mt-0.5 flex-shrink-0" />
                        <div>
                          <h4 className="font-semibold mb-1">Task Description from Community Leader:</h4>
                          <p className="text-sm whitespace-pre-wrap">{selectedType.description}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="text-sm font-medium mb-2 block">Submission URL *</label>
                    <Input 
                      placeholder="https://..." 
                      value={form.url} 
                      onChange={(e) => setForm({ ...form, url: e.target.value })} 
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-medium">Your Submission Description *</label>
                      <span className={cn(
                        "text-xs font-medium px-2 py-1 rounded",
                        isAmbassadorDescValid
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      )}>
                        {ambassadorWordCount} / {MINIMUM_WORD_COUNT} words
                      </span>
                    </div>
                    <Textarea 
                      placeholder={`Describe your submission in detail (minimum ${MINIMUM_WORD_COUNT} words required)...`}
                      value={form.ambassador_description} 
                      onChange={(e) => setForm({ ...form, ambassador_description: e.target.value })}
                      className="min-h-[120px]"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Explain what you've done, why it's valuable, and how it fulfills the task requirements.
                    </p>
                  </div>

                  <DialogFooter className="pt-2 flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button 
                      onClick={handleSubmit} 
                      disabled={creating || !isAmbassadorDescValid} 
                      className={cn(
                        isLight ? "bg-[#302A36] text-[#FEF8E8] hover:bg-[#4a4350]" : "bg-[#23FFFF] text-[#302A36] hover:bg-[#23FFFF]"
                      )}
                    >
                      {creating ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : null}
                      {isAmbassadorDescValid ? "Submit" : `Need ${MINIMUM_WORD_COUNT - ambassadorWordCount} more words`}
                    </Button>
                  </DialogFooter>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {message && (
            <div className={cn(
              "mt-2 p-2 rounded text-sm",
              messageType === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
            )}>{message}</div>
          )}
        </CardHeader>

        <CardContent className="p-0 md:p-6">
          <div className="overflow-x-auto">
            {loading ? (
              <p className="text-center py-6">Loading...</p>
            ) : (
              <div className={cn("rounded-lg border", isLight ? "border-[#302A36]/20" : "border-gray-700")}>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className={cn("border-b", isLight ? "border-[#302A36]/20 bg-gray-50" : "border-gray-700 bg-gray-800/50")}>
                        <th className="text-left p-3 font-medium text-sm">Type</th>
                        <th className="text-left p-3 font-medium text-sm">Task Description</th>
                        <th className="text-left p-3 font-medium text-sm">Your Description</th>
                        <th className="text-left p-3 font-medium text-sm">URL</th>
                        <th className="text-left p-3 font-medium text-sm">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {contributions.length > 0 ? contributions.map((c) => (
                        <tr key={c.id} className={cn(
                          "border-b transition-colors duration-200",
                          isLight ? "border-[#302A36]/10 hover:bg-[#e6e0d0]" : "border-gray-800/50 hover:bg-gray-800/30"
                        )}>
                          <td className="p-3 font-medium">{c.type || "-"}</td>
                          <td className="p-3 max-w-xs">
                            <div className="truncate" title={c.description}>{c.description || "-"}</div>
                          </td>
                        <td className="p-3 max-w-xs">
  <div 
    className="whitespace-pre-wrap break-words" 
    title={c.ambassador_description}
  >
    {c.ambassador_description || "-"}
  </div>
</td>

                          <td className="p-3">
                            <a 
                              href={c.url} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className={cn(
                                "underline hover:no-underline truncate block max-w-xs",
                                isLight ? "text-blue-600" : "text-blue-400"
                              )}
                            >
                              {c.url}
                            </a>
                          </td>
                          <td className="p-3">
                            <Button size="sm" variant="destructive" onClick={() => handleDelete(c.id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={5} className="text-center py-6 text-gray-500">No contributions yet.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}