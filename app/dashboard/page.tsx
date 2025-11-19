"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useRBAC } from "@/components/providers/rbac-provider";
import {
  Folder,
  DollarSign,
  Truck,
  FileText,
  Bot,
  ShieldCheck,
  TrendingUp,
  Users,
  Calendar,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
} from "lucide-react";
import Link from "next/link";

interface DashboardMetric {
  title: string;
  value: string;
  description: string;
  icon: any;
  trend?: number;
  link: string;
  permission: string;
}

interface RecentActivity {
  id: number;
  type: "project" | "finance" | "logistics" | "document";
  title: string;
  description: string;
  timestamp: string;
  user: string;
}

interface QuickAction {
  title: string;
  description: string;
  icon: any;
  link: string;
  permission: string;
  color: string;
}

export default function DashboardPage() {
  const { hasPermission, user } = useRBAC();

  // Mock dashboard metrics
  const metrics: DashboardMetric[] = [
    {
      title: "Active Projects",
      value: "8",
      description: "Currently in progress",
      icon: Folder,
      trend: 12.5,
      link: "/dashboard/projects",
      permission: "projects:read",
    },
    {
      title: "Monthly Revenue",
      value: "$2.4M",
      description: "This month's earnings",
      icon: DollarSign,
      trend: 8.3,
      link: "/dashboard/finance",
      permission: "finance:read",
    },
    {
      title: "Material Orders",
      value: "23",
      description: "Pending orders",
      icon: Truck,
      trend: -5.2,
      link: "/dashboard/logistics",
      permission: "materials:read",
    },
    {
      title: "Documents",
      value: "156",
      description: "Total documents",
      icon: FileText,
      trend: 15.7,
      link: "/dashboard/documents",
      permission: "documents:read",
    },
  ];

  // Quick actions based on user permissions
  const quickActions: QuickAction[] = [
    {
      title: "Create Project",
      description: "Start a new construction project",
      icon: Plus,
      link: "/dashboard/projects/create",
      permission: "projects:create",
      color: "blue",
    },
    {
      title: "Add Transaction",
      description: "Record financial transaction",
      icon: DollarSign,
      link: "/dashboard/finance/transactions/new",
      permission: "finance:create",
      color: "green",
    },
    {
      title: "Request Materials",
      description: "Request materials for project",
      icon: Truck,
      link: "/dashboard/materials/requests/new",
      permission: "materials:create",
      color: "orange",
    },
    {
      title: "Upload Document",
      description: "Add new document to library",
      icon: FileText,
      link: "/dashboard/documents/upload",
      permission: "documents:create",
      color: "purple",
    },
    {
      title: "AI Assistant",
      description: "Get intelligent recommendations",
      icon: Bot,
      link: "/dashboard/ai-assistant",
      permission: "documents:read",
      color: "indigo",
    },
    {
      title: "User Management",
      description: "Manage system users and roles",
      icon: ShieldCheck,
      link: "/dashboard/admin/users",
      permission: "users:read",
      color: "red",
    },
  ];

  // Mock recent activities
  const [recentActivities] = useState<RecentActivity[]>([
    {
      id: 1,
      type: "project",
      title: "Office Building Complex",
      description: "Project updated to 35% completion",
      timestamp: "2 hours ago",
      user: "John Smith",
    },
    {
      id: 2,
      type: "finance",
      title: "Payment Received",
      description: "$150,000 from ABC Corporation",
      timestamp: "4 hours ago",
      user: "Lisa Chen",
    },
    {
      id: 3,
      type: "logistics",
      title: "Material Request",
      description: "Steel materials for Highway Bridge",
      timestamp: "6 hours ago",
      user: "Mike Johnson",
    },
    {
      id: 4,
      type: "document",
      title: "Contract Signed",
      description: "Residential Complex project agreement",
      timestamp: "1 day ago",
      user: "Sarah Williams",
    },
    {
      id: 5,
      type: "project",
      title: "New Project Created",
      description: "Shopping Mall Development",
      timestamp: "2 days ago",
      user: "Tom Brown",
    },
  ]);

  // Module overview data
  const moduleOverview = [
    {
      name: "Projects",
      icon: Folder,
      count: 8,
      status: "active",
      link: "/dashboard/projects",
      permission: "projects:read",
      color: "bg-blue-500",
    },
    {
      name: "Finance",
      icon: DollarSign,
      count: 156,
      status: "healthy",
      link: "/dashboard/finance",
      permission: "finance:read",
      color: "bg-green-500",
    },
    {
      name: "Logistics",
      icon: Truck,
      count: 23,
      status: "warning",
      link: "/dashboard/logistics",
      permission: "materials:read",
      color: "bg-orange-500",
    },
    {
      name: "Documents",
      icon: FileText,
      count: 1247,
      status: "active",
      link: "/dashboard/documents",
      permission: "documents:read",
      color: "bg-purple-500",
    },
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "project":
        return <Folder className="h-4 w-4 text-blue-600" />;
      case "finance":
        return <DollarSign className="h-4 w-4 text-green-600" />;
      case "logistics":
        return <Truck className="h-4 w-4 text-orange-600" />;
      case "document":
        return <FileText className="h-4 w-4 text-purple-600" />;
      default:
        return <Calendar className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500";
      case "healthy":
        return "bg-blue-500";
      case "warning":
        return "bg-orange-500";
      default:
        return "bg-gray-500";
    }
  };

  // Filter metrics and modules based on permissions
  const availableMetrics = metrics.filter(metric =>
    hasPermission(metric.permission.split(':')[0] as any, metric.permission.split(':')[1] as any)
  );

  const availableModules = moduleOverview.filter(module =>
    hasPermission(module.permission.split(':')[0] as any, module.permission.split(':')[1] as any)
  );

  const availableQuickActions = quickActions.filter(action =>
    hasPermission(action.permission.split(':')[0] as any, action.permission.split(':')[1] as any)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {user?.name || "User"}! Here's an overview of your construction management system.
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {availableMetrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.title} className="hover:shadow-md transition-shadow cursor-pointer" asChild>
              <Link href={metric.link}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metric.value}</div>
                  <p className="text-xs text-muted-foreground">{metric.description}</p>
                  {metric.trend && (
                    <div className={`flex items-center text-xs mt-1 ${
                      metric.trend > 0 ? "text-green-600" : "text-red-600"
                    }`}>
                      {metric.trend > 0 ? (
                        <ArrowUpRight className="h-3 w-3 mr-1" />
                      ) : (
                        <ArrowDownRight className="h-3 w-3 mr-1" />
                      )}
                      {Math.abs(metric.trend)}% from last month
                    </div>
                  )}
                </CardContent>
              </Link>
            </Card>
          );
        })}
      </div>

      {/* Module Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {availableModules.map((module) => {
          const Icon = module.icon;
          return (
            <Card key={module.name} className="hover:shadow-md transition-shadow cursor-pointer" asChild>
              <Link href={module.link}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{module.name}</CardTitle>
                  <div className={`p-2 rounded-full ${module.color}`}>
                    <Icon className="h-4 w-4 text-white" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{module.count}</div>
                  <div className="flex items-center space-x-2 mt-2">
                    <div className={`w-2 h-2 rounded-full ${getStatusColor(module.status)}`} />
                    <p className="text-xs text-muted-foreground capitalize">{module.status}</p>
                  </div>
                </CardContent>
              </Link>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common tasks you can perform based on your permissions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {availableQuickActions.slice(0, 5).map((action) => {
              const Icon = action.icon;
              const colorClasses = {
                blue: "bg-blue-500",
                green: "bg-green-500",
                orange: "bg-orange-500",
                purple: "bg-purple-500",
                indigo: "bg-indigo-500",
                red: "bg-red-500",
              };
              return (
                <Button
                  key={action.title}
                  variant="outline"
                  className="w-full justify-start"
                  asChild
                >
                  <Link href={action.link}>
                    <div className={`p-1 rounded mr-2 ${colorClasses[action.color as keyof typeof colorClasses]}`}>
                      <Icon className="h-3 w-3 text-white" />
                    </div>
                    <div className="text-left">
                      <div className="font-medium">{action.title}</div>
                      <div className="text-xs text-muted-foreground">{action.description}</div>
                    </div>
                  </Link>
                </Button>
              );
            })}
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
            <CardDescription>
              Latest updates across all modules
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3">
                  <div className="mt-1">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{activity.title}</p>
                    <p className="text-sm text-muted-foreground">{activity.description}</p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs text-muted-foreground">
                        {activity.user} • {activity.timestamp}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-4">
              View All Activities
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* System Health */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <AlertTriangle className="mr-2 h-5 w-5" />
            System Health & Alerts
          </CardTitle>
          <CardDescription>
            Important notifications and system status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div className="flex items-center space-x-3 p-3 border rounded-lg">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <div>
                <p className="font-medium text-sm">All Systems Operational</p>
                <p className="text-xs text-muted-foreground">No critical issues detected</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 border rounded-lg">
              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
              <div>
                <p className="font-medium text-sm">Low Stock Alert</p>
                <p className="text-xs text-muted-foreground">3 materials need restocking</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 border rounded-lg">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <div>
                <p className="font-medium text-sm">Pending Approvals</p>
                <p className="text-xs text-muted-foreground">5 requests awaiting review</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}