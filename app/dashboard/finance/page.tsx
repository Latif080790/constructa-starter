"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useRBAC } from "@/components/providers/rbac-provider";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  CreditCard,
  FileText,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
} from "lucide-react";
import Link from "next/link";

interface FinancialMetric {
  title: string;
  value: string;
  change: number;
  changeText: string;
  icon: any;
}

interface RecentTransaction {
  id: number;
  date: string;
  description: string;
  type: "INCOME" | "EXPENSE";
  category: string;
  amount: number;
  status: string;
}

interface AccountsReceivable {
  id: number;
  client: string;
  invoiceNumber: string;
  amount: number;
  dueDate: string;
  status: "PENDING" | "PAID" | "OVERDUE";
}

interface AccountsPayable {
  id: number;
  vendor: string;
  invoiceNumber: string;
  amount: number;
  dueDate: string;
  status: "PENDING" | "PAID" | "OVERDUE";
}

export default function FinanceDashboardPage() {
  const { hasPermission } = useRBAC();

  // Mock financial metrics
  const metrics: FinancialMetric[] = [
    {
      title: "Total Revenue",
      value: "$2,450,000",
      change: 12.5,
      changeText: "+12.5% from last month",
      icon: TrendingUp,
    },
    {
      title: "Total Expenses",
      value: "$1,825,000",
      change: -8.3,
      changeText: "-8.3% from last month",
      icon: TrendingDown,
    },
    {
      title: "Net Profit",
      value: "$625,000",
      change: 45.2,
      changeText: "+45.2% from last month",
      icon: DollarSign,
    },
    {
      title: "Outstanding Invoices",
      value: "$185,000",
      change: -15.7,
      changeText: "-15.7% from last month",
      icon: CreditCard,
    },
  ];

  // Mock recent transactions
  const [recentTransactions] = useState<RecentTransaction[]>([
    {
      id: 1,
      date: "2024-01-20",
      description: "Payment received from ABC Corp",
      type: "INCOME",
      category: "Client Payment",
      amount: 150000,
      status: "COMPLETED",
    },
    {
      id: 2,
      date: "2024-01-19",
      description: "Materials purchase from Steel Suppliers",
      type: "EXPENSE",
      category: "Materials",
      amount: 45000,
      status: "COMPLETED",
    },
    {
      id: 3,
      date: "2024-01-18",
      description: "Equipment rental for PRJ-001",
      type: "EXPENSE",
      category: "Equipment",
      amount: 12000,
      status: "PENDING",
    },
    {
      id: 4,
      date: "2024-01-17",
      description: "Payment received from XYZ Developers",
      type: "INCOME",
      category: "Client Payment",
      amount: 85000,
      status: "COMPLETED",
    },
  ]);

  // Mock accounts receivable
  const [accountsReceivable] = useState<AccountsReceivable[]>([
    {
      id: 1,
      client: "ABC Corporation",
      invoiceNumber: "INV-2024-001",
      amount: 125000,
      dueDate: "2024-02-15",
      status: "PENDING",
    },
    {
      id: 2,
      client: "XYZ Developers",
      invoiceNumber: "INV-2024-002",
      amount: 85000,
      dueDate: "2024-01-30",
      status: "OVERDUE",
    },
    {
      id: 3,
      client: "State Transportation",
      invoiceNumber: "INV-2024-003",
      amount: 275000,
      dueDate: "2024-03-01",
      status: "PENDING",
    },
  ]);

  // Mock accounts payable
  const [accountsPayable] = useState<AccountsPayable[]>([
    {
      id: 1,
      vendor: "Steel Suppliers Inc",
      invoiceNumber: "PO-2024-001",
      amount: 45000,
      dueDate: "2024-02-10",
      status: "PENDING",
    },
    {
      id: 2,
      vendor: "Concrete Materials Co",
      invoiceNumber: "PO-2024-002",
      amount: 28000,
      dueDate: "2024-01-25",
      status: "OVERDUE",
    },
    {
      id: 3,
      vendor: "Equipment Rentals Ltd",
      invoiceNumber: "PO-2024-003",
      amount: 12000,
      dueDate: "2024-02-05",
      status: "PENDING",
    },
  ]);

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "default";
      case "PENDING":
        return "secondary";
      case "OVERDUE":
        return "destructive";
      default:
        return "outline";
    }
  };

  const totalReceivable = accountsReceivable.reduce((sum, ar) => sum + ar.amount, 0);
  const totalPayable = accountsPayable.reduce((sum, ap) => sum + ap.amount, 0);

  if (!hasPermission("finance", "read")) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">You don't have permission to access financial data.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Finance Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of your financial performance and accounting data
          </p>
        </div>
        {hasPermission("finance", "create") && (
          <div className="flex space-x-2">
            <Button variant="outline" asChild>
              <Link href="/dashboard/finance/transactions/new">
                <Plus className="mr-2 h-4 w-4" />
                Add Transaction
              </Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/finance/invoices/new">
                <Plus className="mr-2 h-4 w-4" />
                Create Invoice
              </Link>
            </Button>
          </div>
        )}
      </div>

      {/* Financial Metrics Cards */}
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
                <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                  {metric.change > 0 ? (
                    <ArrowUpRight className="h-3 w-3 text-green-600" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3 text-red-600" />
                  )}
                  <span className={metric.change > 0 ? "text-green-600" : "text-red-600"}>
                    {metric.changeText}
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="mr-2 h-5 w-5" />
              Accounts Receivable
            </CardTitle>
            <CardDescription>
              Outstanding client invoices and payments
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total Outstanding:</span>
                <span className="text-lg font-bold">${totalReceivable.toLocaleString()}</span>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {accountsReceivable.slice(0, 3).map((ar) => (
                    <TableRow key={ar.id}>
                      <TableCell className="font-medium">{ar.client}</TableCell>
                      <TableCell>${ar.amount.toLocaleString()}</TableCell>
                      <TableCell>{new Date(ar.dueDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(ar.status)}>
                          {ar.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {hasPermission("finance", "read") && (
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/dashboard/finance/receivable">View All Receivables</Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CreditCard className="mr-2 h-5 w-5" />
              Accounts Payable
            </CardTitle>
            <CardDescription>
              Outstanding vendor invoices and payments
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total Outstanding:</span>
                <span className="text-lg font-bold">${totalPayable.toLocaleString()}</span>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vendor</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {accountsPayable.slice(0, 3).map((ap) => (
                    <TableRow key={ap.id}>
                      <TableCell className="font-medium">{ap.vendor}</TableCell>
                      <TableCell>${ap.amount.toLocaleString()}</TableCell>
                      <TableCell>{new Date(ap.dueDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(ap.status)}>
                          {ap.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {hasPermission("finance", "read") && (
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/dashboard/finance/payable">View All Payables</Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>
            Latest financial transactions and journal entries
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentTransactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>{new Date(transaction.date).toLocaleDateString()}</TableCell>
                  <TableCell className="font-medium">{transaction.description}</TableCell>
                  <TableCell>{transaction.category}</TableCell>
                  <TableCell>
                    <Badge variant={transaction.type === "INCOME" ? "default" : "secondary"}>
                      {transaction.type}
                    </Badge>
                  </TableCell>
                  <TableCell className={`text-right font-medium ${
                    transaction.type === "INCOME" ? "text-green-600" : "text-red-600"
                  }`}>
                    {transaction.type === "INCOME" ? "+" : "-"}
                    ${transaction.amount.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(transaction.status)}>
                      {transaction.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {hasPermission("finance", "read") && (
            <div className="mt-4">
              <Button variant="outline" className="w-full" asChild>
                <Link href="/dashboard/finance/transactions">View All Transactions</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}