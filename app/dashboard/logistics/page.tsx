"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useRBAC } from "@/components/providers/rbac-provider";
import {
  Package,
  Truck,
  AlertTriangle,
  TrendingUp,
  Users,
  DollarSign,
  Plus,
  Eye,
  Edit,
} from "lucide-react";
import Link from "next/link";

interface LogisticsMetric {
  title: string;
  value: string;
  description: string;
  icon: any;
  trend?: number;
}

interface MaterialRequest {
  id: number;
  requestNumber: string;
  project: string;
  requestedBy: string;
  requiredDate: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "COMPLETED";
  itemCount: number;
  totalValue: number;
}

interface PurchaseOrder {
  id: number;
  orderNumber: string;
  vendor: string;
  orderDate: string;
  expectedDate: string;
  status: "DRAFT" | "SENT" | "APPROVED" | "RECEIVED" | "CANCELLED";
  totalAmount: number;
  items: number;
}

interface InventoryAlert {
  id: number;
  material: string;
  currentStock: number;
  minStock: number;
  unit: string;
  status: "LOW" | "CRITICAL" | "OUT_OF_STOCK";
}

export default function LogisticsDashboardPage() {
  const { hasPermission } = useRBAC();

  // Mock logistics metrics
  const metrics: LogisticsMetric[] = [
    {
      title: "Active Vendors",
      value: "47",
      description: "Registered suppliers",
      icon: Users,
      trend: 8.2,
    },
    {
      title: "Total Materials",
      value: "1,248",
      description: "Unique material types",
      icon: Package,
      trend: 12.5,
    },
    {
      title: "Pending Requests",
      value: "23",
      description: "Awaiting approval",
      icon: AlertTriangle,
    },
    {
      title: "Monthly Spending",
      value: "$425K",
      description: "On materials & supplies",
      icon: DollarSign,
      trend: -5.3,
    },
  ];

  // Mock material requests
  const [materialRequests] = useState<MaterialRequest[]>([
    {
      id: 1,
      requestNumber: "MR-2024-001",
      project: "Office Building Complex",
      requestedBy: "Mike Johnson",
      requiredDate: "2024-02-05",
      status: "PENDING",
      itemCount: 5,
      totalValue: 45000,
    },
    {
      id: 2,
      requestNumber: "MR-2024-002",
      project: "Highway Bridge Construction",
      requestedBy: "Sarah Williams",
      requiredDate: "2024-02-10",
      status: "APPROVED",
      itemCount: 3,
      totalValue: 78000,
    },
    {
      id: 3,
      requestNumber: "MR-2024-003",
      project: "Residential Complex",
      requestedBy: "Tom Brown",
      requiredDate: "2024-02-08",
      status: "COMPLETED",
      itemCount: 8,
      totalValue: 32000,
    },
  ]);

  // Mock purchase orders
  const [purchaseOrders] = useState<PurchaseOrder[]>([
    {
      id: 1,
      orderNumber: "PO-2024-001",
      vendor: "Steel Suppliers Inc",
      orderDate: "2024-01-15",
      expectedDate: "2024-02-01",
      status: "SENT",
      totalAmount: 125000,
      items: 4,
    },
    {
      id: 2,
      orderNumber: "PO-2024-002",
      vendor: "Concrete Materials Co",
      orderDate: "2024-01-18",
      expectedDate: "2024-02-05",
      status: "APPROVED",
      totalAmount: 68000,
      items: 2,
    },
    {
      id: 3,
      orderNumber: "PO-2024-003",
      vendor: "Equipment Rentals Ltd",
      orderDate: "2024-01-20",
      expectedDate: "2024-01-30",
      status: "RECEIVED",
      totalAmount: 15000,
      items: 1,
    },
  ]);

  // Mock inventory alerts
  const [inventoryAlerts] = useState<InventoryAlert[]>([
    {
      id: 1,
      material: "Cement Grade A",
      currentStock: 15,
      minStock: 50,
      unit: "bags",
      status: "CRITICAL",
    },
    {
      id: 2,
      material: "Steel Rebar #4",
      currentStock: 120,
      minStock: 150,
      unit: "tons",
      status: "LOW",
    },
    {
      id: 3,
      material: "Electrical Wiring",
      currentStock: 0,
      minStock: 25,
      unit: "rolls",
      status: "OUT_OF_STOCK",
    },
    {
      id: 4,
      material: "Insulation Foam",
      currentStock: 8,
      minStock: 10,
      unit: "sheets",
      status: "LOW",
    },
  ]);

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "COMPLETED":
      case "RECEIVED":
        return "default";
      case "PENDING":
      case "SENT":
        return "secondary";
      case "APPROVED":
        return "outline";
      case "REJECTED":
      case "CANCELLED":
        return "destructive";
      default:
        return "outline";
    }
  };

  const getAlertBadgeVariant = (status: string) => {
    switch (status) {
      case "CRITICAL":
      case "OUT_OF_STOCK":
        return "destructive";
      case "LOW":
        return "secondary";
      default:
        return "outline";
    }
  };

  if (!hasPermission("materials", "read")) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">You don't have permission to access logistics data.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Logistics & Materials</h1>
          <p className="text-muted-foreground">
            Manage vendors, materials, inventory, and supply chain operations
          </p>
        </div>
        {hasPermission("materials", "create") && (
          <div className="flex space-x-2">
            <Button variant="outline" asChild>
              <Link href="/dashboard/materials/requests/new">
                <Plus className="mr-2 h-4 w-4" />
                Material Request
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/dashboard/purchase-orders/new">
                <Plus className="mr-2 h-4 w-4" />
                Purchase Order
              </Link>
            </Button>
          </div>
        )}
      </div>

      {/* Logistics Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.title}>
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
                    <TrendingUp className="h-3 w-3 mr-1" />
                    {metric.trend > 0 ? "+" : ""}{metric.trend}% from last month
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Material Requests */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Package className="mr-2 h-5 w-5" />
              Recent Material Requests
            </CardTitle>
            <CardDescription>
              Latest material requests requiring attention
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Request #</TableHead>
                  <TableHead>Project</TableHead>
                  <TableHead>Requested By</TableHead>
                  <TableHead>Required Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Value</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {materialRequests.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell className="font-medium">{request.requestNumber}</TableCell>
                    <TableCell>{request.project}</TableCell>
                    <TableCell>{request.requestedBy}</TableCell>
                    <TableCell>{new Date(request.requiredDate).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(request.status)}>
                        {request.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">${request.totalValue.toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {hasPermission("materials", "read") && (
              <div className="mt-4">
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/dashboard/materials/requests">View All Requests</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Inventory Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertTriangle className="mr-2 h-5 w-5" />
              Inventory Alerts
            </CardTitle>
            <CardDescription>
              Materials that need restocking
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {inventoryAlerts.map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-sm">{alert.material}</span>
                      <Badge variant={getAlertBadgeVariant(alert.status)}>
                        {alert.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Current: {alert.currentStock} {alert.unit} • Min: {alert.minStock} {alert.unit}
                    </div>
                  </div>
                  {hasPermission("materials", "create") && (
                    <Button size="sm" variant="outline">
                      Order
                    </Button>
                  )}
                </div>
              ))}
            </div>
            {hasPermission("materials", "read") && (
              <div className="mt-4">
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/dashboard/inventory">View Inventory</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Purchase Orders */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Truck className="mr-2 h-5 w-5" />
            Recent Purchase Orders
          </CardTitle>
          <CardDescription>
            Latest purchase orders and their status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order #</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Order Date</TableHead>
                <TableHead>Expected Date</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total Amount</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {purchaseOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">{order.orderNumber}</TableCell>
                  <TableCell>{order.vendor}</TableCell>
                  <TableCell>{new Date(order.orderDate).toLocaleDateString()}</TableCell>
                  <TableCell>{new Date(order.expectedDate).toLocaleDateString()}</TableCell>
                  <TableCell>{order.items}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(order.status)}>
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">${order.totalAmount.toLocaleString()}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/dashboard/purchase-orders/${order.id}`}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>
                      {hasPermission("materials", "update") && order.status !== "RECEIVED" && (
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/dashboard/purchase-orders/${order.id}/edit`}>
                            <Edit className="h-4 w-4" />
                          </Link>
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {hasPermission("materials", "read") && (
            <div className="mt-4">
              <Button variant="outline" className="w-full" asChild>
                <Link href="/dashboard/purchase-orders">View All Orders</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}