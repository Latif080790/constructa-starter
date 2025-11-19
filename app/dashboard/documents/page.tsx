"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useRBAC } from "@/components/providers/rbac-provider";
import {
  FileText,
  Upload,
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  Calendar,
  User,
  Folder,
  Signature,
} from "lucide-react";

interface Document {
  id: number;
  title: string;
  description: string;
  documentNumber: string;
  type: string;
  category: string;
  status: "DRAFT" | "PENDING_REVIEW" | "APPROVED" | "REJECTED" | "ARCHIVED";
  version: number;
  fileName: string;
  fileSize: number;
  uploadedBy: string;
  uploadedAt: string;
  isConfidential: boolean;
  tags: string[];
}

export default function DocumentsPage() {
  const { hasPermission } = useRBAC();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Mock documents data
  useEffect(() => {
    const mockDocuments: Document[] = [
      {
        id: 1,
        title: "Project Contract - Office Building",
        description: "Signed contract with ABC Corporation for office building construction",
        documentNumber: "DOC-2024-001",
        type: "Contract",
        category: "Legal",
        status: "APPROVED",
        version: 2,
        fileName: "office_building_contract_v2.pdf",
        fileSize: 2048576,
        uploadedBy: "John Smith",
        uploadedAt: "2024-01-15T10:30:00Z",
        isConfidential: true,
        tags: ["contract", "legal", "office-building"],
      },
      {
        id: 2,
        title: "Architectural Drawings - Floor Plans",
        description: "Detailed floor plans for residential complex project",
        documentNumber: "DOC-2024-002",
        type: "Drawing",
        category: "Design",
        status: "APPROVED",
        version: 1,
        fileName: "floor_plans_residential.pdf",
        fileSize: 5242880,
        uploadedBy: "Sarah Johnson",
        uploadedAt: "2024-01-16T14:20:00Z",
        isConfidential: false,
        tags: ["drawings", "floor-plans", "residential"],
      },
      {
        id: 3,
        title: "Safety Manual - Site Operations",
        description: "Comprehensive safety guidelines for construction site operations",
        documentNumber: "DOC-2024-003",
        type: "Manual",
        category: "Safety",
        status: "PENDING_REVIEW",
        version: 1,
        fileName: "safety_manual_site_operations.pdf",
        fileSize: 1536000,
        uploadedBy: "Mike Davis",
        uploadedAt: "2024-01-18T09:15:00Z",
        isConfidential: false,
        tags: ["safety", "manual", "operations"],
      },
      {
        id: 4,
        title: "Budget Breakdown - Q1 2024",
        description: "Detailed budget breakdown for first quarter 2024 projects",
        documentNumber: "DOC-2024-004",
        type: "Report",
        category: "Finance",
        status: "APPROVED",
        version: 1,
        fileName: "budget_breakdown_q1_2024.xlsx",
        fileSize: 307200,
        uploadedBy: "Lisa Chen",
        uploadedAt: "2024-01-19T11:45:00Z",
        isConfidential: true,
        tags: ["budget", "finance", "quarterly"],
      },
      {
        id: 5,
        title: "Meeting Minutes - Project Kickoff",
        description: "Initial project kickoff meeting minutes and action items",
        documentNumber: "DOC-2024-005",
        type: "Minutes",
        category: "Communication",
        status: "DRAFT",
        version: 1,
        fileName: "kickoff_meeting_minutes.docx",
        fileSize: 512000,
        uploadedBy: "Tom Wilson",
        uploadedAt: "2024-01-20T16:00:00Z",
        isConfidential: false,
        tags: ["meeting", "minutes", "kickoff"],
      },
    ];

    setDocuments(mockDocuments);
  }, []);

  // Filter documents based on search and filters
  const filteredDocuments = documents.filter((document) => {
    const matchesSearch = document.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          document.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          document.documentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          document.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = typeFilter === "all" || document.type === typeFilter;
    const matchesStatus = statusFilter === "all" || document.status === statusFilter;

    return matchesSearch && matchesType && matchesStatus;
  });

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "APPROVED":
        return "default";
      case "PENDING_REVIEW":
        return "secondary";
      case "DRAFT":
        return "outline";
      case "REJECTED":
        return "destructive";
      case "ARCHIVED":
        return "outline";
      default:
        return "outline";
    }
  };

  const formatFileSize = (bytes: number) => {
    const sizes = ["B", "KB", "MB", "GB"];
    if (bytes === 0) return "0 B";
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + " " + sizes[i];
  };

  // Calculate statistics
  const totalDocuments = documents.length;
  const pendingReview = documents.filter(d => d.status === "PENDING_REVIEW").length;
  const approvedDocs = documents.filter(d => d.status === "APPROVED").length;
  const confidentialDocs = documents.filter(d => d.isConfidential).length;

  if (!hasPermission("documents", "read")) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">You don't have permission to access documents.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Documents</h1>
          <p className="text-muted-foreground">
            Manage project documents, contracts, drawings, and files
          </p>
        </div>
        {hasPermission("documents", "create") && (
          <div className="flex space-x-2">
            <Button variant="outline" asChild>
              <Link href="/dashboard/documents/upload">
                <Upload className="mr-2 h-4 w-4" />
                Upload Document
              </Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/documents/create">
                <FileText className="mr-2 h-4 w-4" />
                Create Document
              </Link>
            </Button>
          </div>
        )}
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Documents</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalDocuments}</div>
            <p className="text-xs text-muted-foreground">
              All documents in system
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingReview}</div>
            <p className="text-xs text-muted-foreground">
              Documents awaiting approval
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <Signature className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{approvedDocs}</div>
            <p className="text-xs text-muted-foreground">
              Approved and active
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Confidential</CardTitle>
            <Folder className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{confidentialDocs}</div>
            <p className="text-xs text-muted-foreground">
              Restricted access files
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle>Document Library</CardTitle>
          <CardDescription>
            Search and filter documents to find what you need
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search documents..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Contract">Contract</SelectItem>
                <SelectItem value="Drawing">Drawing</SelectItem>
                <SelectItem value="Manual">Manual</SelectItem>
                <SelectItem value="Report">Report</SelectItem>
                <SelectItem value="Minutes">Minutes</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="DRAFT">Draft</SelectItem>
                <SelectItem value="PENDING_REVIEW">Pending Review</SelectItem>
                <SelectItem value="APPROVED">Approved</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
                <SelectItem value="ARCHIVED">Archived</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Documents Table */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Document</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Version</TableHead>
                <TableHead>Uploaded By</TableHead>
                <TableHead>Upload Date</TableHead>
                <TableHead>File Size</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDocuments.map((document) => (
                <TableRow key={document.id}>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {document.isConfidential && (
                        <Badge variant="destructive" className="text-xs">C</Badge>
                      )}
                      <div>
                        <div className="font-medium">{document.title}</div>
                        <div className="text-sm text-muted-foreground">
                          {document.documentNumber}
                        </div>
                        {document.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {document.tags.map((tag) => (
                              <Badge key={tag} variant="outline" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{document.type}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(document.status)}>
                      {document.status.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell>v{document.version}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span>{document.uploadedBy}</span>
                    </div>
                  </TableCell>
                  <TableCell>{new Date(document.uploadedAt).toLocaleDateString()}</TableCell>
                  <TableCell>{formatFileSize(document.fileSize)}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm" asChild>
                        <a href={`/dashboard/documents/${document.id}`}>
                          <Eye className="h-4 w-4" />
                        </a>
                      </Button>
                      <Button variant="ghost" size="sm" asChild>
                        <a href={`/api/documents/${document.id}/download`}>
                          <Download className="h-4 w-4" />
                        </a>
                      </Button>
                      {hasPermission("documents", "update") && (
                        <Button variant="ghost" size="sm" asChild>
                          <a href={`/dashboard/documents/${document.id}/edit`}>
                            <Edit className="h-4 w-4" />
                          </a>
                        </Button>
                      )}
                      {hasPermission("documents", "delete") && (
                        <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {filteredDocuments.length === 0 && (
            <div className="text-center py-8">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-2 text-muted-foreground">No documents found matching your criteria.</p>
              {hasPermission("documents", "create") && (
                <Button className="mt-4" asChild>
                  <Link href="/dashboard/documents/upload">Upload First Document</Link>
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}