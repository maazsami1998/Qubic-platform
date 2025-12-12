import { useState } from "react";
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
import { Search, Shield, UserMinus, UserPlus } from "lucide-react";

export default function UserManagement() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isLight = theme === "light";

  const [roleFilter, setRoleFilter] = useState("all");
  const [search, setSearch] = useState("");

  const data = [
    { id: 1, name: "Jane Doe", email: "jane@example.com", role: "Ambassador" },
    { id: 2, name: "John Smith", email: "john@example.com", role: "Reviewer" },
    { id: 3, name: "Sara Khan", email: "sara@example.com", role: "Admin" },
  ];

  const filteredData = data.filter(
    (user) =>
      (roleFilter === "all" || user.role === roleFilter) &&
      (user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase()))
  );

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
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-3 md:space-y-0">
            <CardTitle
              className={cn(
                "text-xl md:text-2xl font-bold flex items-center font-heading transition-colors duration-200",
                isLight ? "text-[#302A36]" : "text-[#23FFFF]"
              )}
            >
              <Shield className="h-5 w-5 mr-2" />
              {"User Management"}
            </CardTitle>

            <div className="flex space-x-2">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder={t("search.user") || "Search user..."}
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
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className={cn(
                  "border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 transition-all",
                  isLight
                    ? "bg-white border-[#302A36]/20 focus:ring-[#302A36]/40"
                    : "bg-[#1F2937] border-[#00D4FF]/20 focus:ring-[#00D4FF]/40 text-white"
                )}
              >
                <option value="all">All</option>
                <option value="Admin">Admin</option>
                <option value="Reviewer">Reviewer</option>
                <option value="Ambassador">Ambassador</option>
              </select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0 md:p-6">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow
                  className={cn(
                    "border-b transition-colors duration-200",
                    isLight ? "border-[#302A36]/20" : "border-gray-700"
                  )}
                >
                  <TableHead className="px-3 md:px-6 text-sm md:text-base font-medium">
                    Name
                  </TableHead>
                  <TableHead className="px-3 md:px-6 text-sm md:text-base font-medium">
                    Email
                  </TableHead>
                  <TableHead className="px-3 md:px-6 text-sm md:text-base font-medium text-center">
                    Role
                  </TableHead>
                  <TableHead className="px-3 md:px-6 text-sm md:text-base font-medium text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.map((user) => (
                  <TableRow
                    key={user.id}
                    className={cn(
                      "border-b transition-colors duration-200",
                      isLight
                        ? "border-[#302A36]/10 hover:bg-[#e6e0d0]"
                        : "border-gray-800/50 hover:bg-gray-800/30"
                    )}
                  >
                    <TableCell className="px-3 md:px-6 font-medium">
                      {user.name}
                    </TableCell>
                    <TableCell className="px-3 md:px-6">{user.email}</TableCell>
                    <TableCell className="px-3 md:px-6 text-center">
                      <span
                        className={cn(
                          "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium",
                          user.role === "Admin"
                            ? isLight
                              ? "bg-blue-100 text-blue-800"
                              : "bg-blue-900 text-blue-300"
                            : user.role === "Reviewer"
                            ? isLight
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-yellow-900 text-yellow-300"
                            : isLight
                            ? "bg-green-100 text-green-800"
                            : "bg-green-900 text-green-300"
                        )}
                      >
                        {user.role}
                      </span>
                    </TableCell>
                    <TableCell className="px-3 md:px-6 text-right space-x-2">
                      {user.role !== "Admin" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className={cn(
                            isLight
                              ? "text-blue-600 hover:bg-blue-100"
                              : "text-blue-400 hover:bg-gray-700"
                          )}
                        >
                          <UserPlus className="h-4 w-4 mr-1" /> Promote
                        </Button>
                      )}
                      {user.role !== "Ambassador" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className={cn(
                            isLight
                              ? "text-yellow-600 hover:bg-yellow-100"
                              : "text-yellow-400 hover:bg-gray-700"
                          )}
                        >
                          <Shield className="h-4 w-4 mr-1" /> Demote
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className={cn(
                          isLight
                            ? "text-red-600 hover:bg-red-100"
                            : "text-red-400 hover:bg-gray-700"
                        )}
                      >
                        <UserMinus className="h-4 w-4 mr-1" /> Remove
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
