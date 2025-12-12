import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";
import { Plus, Trash2, Loader2 } from "lucide-react";
import {
  getContributionTypes,
  createContributionType,
  deleteContributionType,
  ContributionType,
} from "@/api/contributionTypes";
import { useToast } from "@/hooks/use-toast";

export default function ContributionTypes() {
  const { theme } = useTheme();
  const { toast } = useToast();
  const [types, setTypes] = useState<ContributionType[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newType, setNewType] = useState({ name: "", description: "" });

  // Messages below heading
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  // Auto-hide message
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  // Load all contribution types
  useEffect(() => {
    const fetchTypes = async () => {
      try {
        setLoading(true);
        const data = await getContributionTypes();
        setTypes(data);
      } catch (err: any) {
        toast({ title: "Failed to load types", description: err.message, variant: "destructive" });
        setMessage("Failed to load contribution types");
        setMessageType("error");
      } finally {
        setLoading(false);
      }
    };
    fetchTypes();
  }, [toast]);

  // Add new contribution type
  const handleAddType = async () => {
    if (!newType.name.trim()) {
      toast({ title: "Name required", variant: "destructive" });
      setMessage("Name is required");
      setMessageType("error");
      return;
    }

    try {
      setCreating(true);
      const added = await createContributionType(newType);
      setTypes((prev) => [...prev, added]);
      setNewType({ name: "", description: "" });
      toast({ title: "Contribution type added successfully" });
      setMessage("Contribution type added successfully");
      setMessageType("success");
    } catch (err: any) {
      toast({ title: "Error adding type", description: err.message, variant: "destructive" });
      setMessage(err.message || "Failed to add type");
      setMessageType("error");
    } finally {
      setCreating(false);
    }
  };

  // Delete contribution type
  const handleDeleteType = async (id: string) => {
    if (!confirm("Are you sure you want to delete this type?")) return;

    try {
      await deleteContributionType(id);
      setTypes(types.filter((t) => t.id !== id));
      toast({ title: "Deleted successfully" });
      setMessage("Contribution type deleted successfully");
      setMessageType("success");
    } catch (err: any) {
      toast({ title: "Error deleting type", description: err.message, variant: "destructive" });
      setMessage(err.message || "Failed to delete type");
      setMessageType("error");
    }
  };

  return (
    <div
      className={cn(
        "p-4 md:p-8 transition-all duration-200",
        theme === "light" ? "bg-[#FEF8E8]" : "bg-[#302A36]"
      )}
    >
      <Card
        className={cn(
          "max-w-3xl mx-auto shadow-lg transition-all duration-200",
          theme === "light"
            ? "bg-[#FEF8E8] border-[#302A36]/20"
            : "bg-[#302A36] border-[#00D4FF]/20"
        )}
      >
        <CardHeader>
          <CardTitle
            className={cn(
              "text-2xl font-bold",
              theme === "light" ? "text-[#302A36]" : "text-[#23FFFF]"
            )}
          >
            Contribution Types
          </CardTitle>

          {/* Inline message below heading */}
          {message && (
            <div
              className={cn(
                "mt-2 p-2 rounded text-sm",
                messageType === "success"
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              )}
            >
              {message}
            </div>
          )}
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Add New Type */}
          <div
            className={cn(
              "p-4 rounded-xl border",
              theme === "light"
                ? "border-[#302A36]/20 bg-white"
                : "border-[#00D4FF]/20 bg-gray-800/40"
            )}
          >
            <Label
              className={cn(
                "block mb-2 font-semibold",
                theme === "light" ? "text-[#302A36]" : "text-[#23FFFF]"
              )}
            >
              Add New Contribution Type
            </Label>
            <div className="grid md:grid-cols-2 gap-3">
              <Input
                placeholder="Type Name (e.g., Reddit)"
                value={newType.name}
                onChange={(e) => setNewType({ ...newType, name: e.target.value })}
              />
              <Input
                placeholder="Description (optional)"
                value={newType.description}
                onChange={(e) => setNewType({ ...newType, description: e.target.value })}
              />
            </div>
            <Button
              onClick={handleAddType}
              disabled={creating}
              className="mt-3 flex items-center gap-2"
            >
              {creating ? <Loader2 className="animate-spin" size={16} /> : <Plus size={16} />}
              Add Type
            </Button>
          </div>

          {/* Type List */}
          {loading ? (
            <p className="text-center py-4">Loading...</p>
          ) : types.length === 0 ? (
            <p
              className={cn(
                "text-center py-4",
                theme === "light" ? "text-[#302A36]/60" : "text-gray-300"
              )}
            >
              No contribution types added yet.
            </p>
          ) : (
            <div className="space-y-3">
              {types.map((type) => (
                <div
                  key={type.id}
                  className={cn(
                    "flex justify-between items-center p-3 rounded-lg border transition-all duration-200",
                    theme === "light"
                      ? "border-[#302A36]/20 bg-white hover:shadow-sm"
                      : "border-[#00D4FF]/20 bg-gray-800/40 hover:bg-gray-700/40"
                  )}
                >
                  <div>
                    <p
                      className={cn(
                        "font-semibold",
                        theme === "light" ? "text-[#302A36]" : "text-[#23FFFF]"
                      )}
                    >
                      {type.name}
                    </p>
                    <p
                      className={cn(
                        "text-sm",
                        theme === "light" ? "text-[#302A36]/70" : "text-gray-300"
                      )}
                    >
                      {type.description || "No description"}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteType(type.id)}
                    className={cn(
                      "hover:scale-110 transition-transform",
                      theme === "light"
                        ? "text-[#302A36] hover:text-red-600"
                        : "text-gray-300 hover:text-red-400"
                    )}
                  >
                    <Trash2 size={18} />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
