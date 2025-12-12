// src/App.tsx
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import DashboardLayout from "./components/DashboardLayout";
import VisitorsView from "./components/VisitorsView";
import Dashboard from "./pages/dashboard";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { WalletProvider } from "@/hooks/useWallet";
import { ThemeProvider } from "@/hooks/useTheme";
import { LanguageProvider } from "@/hooks/useLanguage";
import AdminDashboardLayout from "./components/AdminDashboardLayout";
import AdminDashboard from "./pages/AdminDashboard";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import SuperAdminDashboardLayout from "./components/SuperAdminDashboardLayout";
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import ProtectedRoute from "@/components/ProtectedRoute";
import { AuthProvider } from "@/context/AuthContext";
import ResetPassword from "./pages/auth/ResetPassword";
import DiscordCallback from "./pages/DiscordCallback";

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="dark">
          <Toaster />
          <LanguageProvider>
            <ThemeProvider>
              <AuthProvider>
                <WalletProvider>
                  <BrowserRouter>
                    <Routes>
                      {/* Public auth routes */}
                      <Route path="/login" element={<Login />} />
                      <Route path="/register" element={<Register />} />
                      <Route path="/forgot-password" element={<ForgotPassword />} />
                      <Route path="/reset-password/:token" element={<ResetPassword />} />
                      {/* Discord OAuth Callback - Does not need auth check */}

                      <Route path="/auth/discord/callback" element={<DiscordCallback />} />

                      {/* Visitor route: no dashboard layout */}
                      <Route path="/" element={<Layout><VisitorsView /></Layout>} />

                      {/* Dashboard route: any authenticated ambassador */}
                      <Route
                        path="/dashboard"
                        element={
                          <ProtectedRoute
                            requireRole="ambassador"
                            element={
                              <DashboardLayout>
                                <Dashboard />
                              </DashboardLayout>
                            }
                          />
                        }
                      />


                      {/* Admin route: require admin or superadmin */}
                      <Route
                        path="/community-lead"
                        element={
                          <ProtectedRoute
                            requireRole="admin"
                            element={
                              <AdminDashboardLayout>
                                <AdminDashboard />
                              </AdminDashboardLayout>
                            }
                          />
                        }
                      />

                      {/* Super Admin Dashboard: require superadmin */}
                      {/* <Route
                        path="/super-admin"
                        element={
                          <ProtectedRoute
                            requireRole="superadmin"
                            element={
                              <SuperAdminDashboardLayout>
                                <SuperAdminDashboard />
                              </SuperAdminDashboardLayout>
                            }
                          />
                        }
                      /> */}

                      {/* Fallbacks */}
                      <Route path="/unauthorized" element={<div className="p-6">Unauthorized</div>} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </BrowserRouter>
                </WalletProvider>
              </AuthProvider>
            </ThemeProvider>
          </LanguageProvider>
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
