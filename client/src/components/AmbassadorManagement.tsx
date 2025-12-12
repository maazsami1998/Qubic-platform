import { useState, useEffect } from "react";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";
import {
  Card, CardHeader, CardTitle, CardContent,
} from "@/components/ui/card";
import {
  Table, TableHeader, TableHead, TableBody, TableRow, TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { UserPlus, Users, Edit, Trash2 } from "lucide-react";
import { getAmbassadors, createAmbassador, updateAmbassador, deleteAmbassador, Ambassador } from "@/api/ambassador";

export default function AmbassadorManagement() {
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [ambassadors, setAmbassadors] = useState<Ambassador[]>([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    community: "",
    country: "",
    role: "ambassador" as const,
  });
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  // Fetch ambassadors
  useEffect(() => {
    const fetchAmbassadors = async () => {
      try {
        const data = await getAmbassadors();
        setAmbassadors(data || []);
      } catch (err: any) {
        console.error("Failed to fetch ambassadors:", err);
        setMessage("Failed to load ambassadors. Please check your connection or try again later.");
        setMessageType("error");
      }
    };
    fetchAmbassadors();
  }, []);

  // Auto-hide message
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  const resetForm = () => {
    setForm({
      name: "",
      email: "",
      password: "",
      community: "",
      country: "",
      role: "ambassador",
    });
    setEditId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editId) {
        const updated = await updateAmbassador(editId, form);
        setAmbassadors((prev) => prev.map((a) => (a.id === editId ? updated : a)));
        setMessage("Ambassador updated successfully!");
        setMessageType("success");
      } else {
        const newAmbassador = await createAmbassador(form);
        setAmbassadors((prev) => [...prev, newAmbassador]);
        setMessage("Ambassador created successfully!");
        setMessageType("success");
      }
      resetForm();
      setOpen(false);
    } catch (err: any) {
      console.error("Save failed:", err);
      setMessage(err.response?.data?.message || "Failed to save ambassador. Please try again.");
      setMessageType("error");
    }
  };

  const handleEdit = (amb: Ambassador) => {
    setForm({
      name: amb.name,
      email: amb.email,
      password: "",
      community: amb.community,
      country: amb.country,
      role: "ambassador",
    });
    setEditId(amb.id);
    setOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this ambassador?")) return;
    try {
      await deleteAmbassador(id);
      setAmbassadors((prev) => prev.filter((a) => a.id !== id));
      setMessage("Ambassador deleted successfully!");
      setMessageType("success");
    } catch (err: any) {
      console.error("Delete failed:", err);
      setMessage(err.response?.data?.message || "Failed to delete ambassador. Please try again.");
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
              "text-xl md:text-2xl font-bold flex items-center font-heading transition-colors duration-200",
              isLight ? "text-[#302A36]" : "text-[#23FFFF]"
            )}>
              <Users className="h-5 w-5 md:h-6 md:w-6 mr-2" />
              Ambassador Management
            </CardTitle>

            {/* Dialog trigger button */}
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={() => { resetForm(); setOpen(true); }}
                  className={cn(
                    "flex items-center space-x-2",
                    isLight
                      ? "bg-[#302A36] text-[#FEF8E8] hover:bg-[#4a4350]"
                      : "bg-[#23FFFF] text-[#302A36] hover:bg-[#23FFFF]"
                  )}
                >
                  <UserPlus className="h-4 w-4" />
                  <span>{editId ? "Edit Ambassador" : "Add Ambassador"}</span>
                </Button>
              </DialogTrigger>

              <DialogContent className={cn(
                "sm:max-w-md rounded-xl transition-all",
                isLight ? "bg-[#FEF8E8] text-[#302A36]" : "bg-[#1F2937] text-white"
              )}>
                <DialogHeader>
                  <DialogTitle className="text-lg font-semibold">
                    {editId ? "Edit Ambassador" : "Add New Ambassador"}
                  </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                  <Input placeholder="Ambassador Name" value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                  <Input placeholder="Ambassador Email" type="email" value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })} required disabled={!!editId} />
                  {!editId && (
                    <Input placeholder="Password" type="password" value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                  )}
                  <Input placeholder="Community" value={form.community}
                    onChange={(e) => setForm({ ...form, community: e.target.value })} required />
                  <Input placeholder="Country" value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })} required />

                  <DialogFooter className="pt-2 flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      className={cn(
                        isLight
                          ? "bg-[#302A36] text-[#FEF8E8] hover:bg-[#4a4350]"
                          : "bg-[#23FFFF] text-[#302A36] hover:bg-[#23FFFF]"
                      )}
                    >
                      {editId ? "Update" : "Save"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Inline message below heading */}
          {message && (
            <div className={cn(
              "mt-2 p-2 rounded text-sm",
              messageType === "success"
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            )}>
              {message}
            </div>
          )}
        </CardHeader>

        <CardContent className="p-0 md:p-6">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className={cn(
                  "border-b transition-colors duration-200",
                  isLight ? "border-[#302A36]/20" : "border-gray-700"
                )}>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Community</TableHead>
                  <TableHead>Country</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ambassadors.length > 0 ? (
                  ambassadors.map((amb) => (
                    <TableRow key={amb.id} className={cn(
                      "border-b transition-colors duration-200",
                      isLight
                        ? "border-[#302A36]/10 hover:bg-[#e6e0d0]"
                        : "border-gray-800/50 hover:bg-gray-800/30"
                    )}>
                      <TableCell>{amb.name}</TableCell>
                      <TableCell>{amb.email}</TableCell>
                      <TableCell>{amb.community}</TableCell>
                      <TableCell>{amb.country}</TableCell>
                      <TableCell className="space-x-2">
                        <Button size="sm" variant="outline" onClick={() => handleEdit(amb)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDelete(amb.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-6 text-gray-500">
                      No ambassadors added yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
