"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRBAC } from "@/components/providers/rbac-provider";
import {
  Edit,
  Calendar,
  MapPin,
  Users,
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  Settings,
} from "lucide-react";
import Link from "next/link";

interface ProjectDetails {
  id: number;
  name: string;
  description: string;
  code: string;
  status: "PLANNING" | "IN_PROGRESS" | "ON_HOLD" | "COMPLETED" | "CANCELLED";
  startDate: string;
  endDate: string;
  actualStartDate?: string;
  actualEndDate?: string;
  budget: number;
  actualCost: number;
  progress: number;
  location: string;
  clientName: string;
  clientContact: string;
  projectManager: {
    id: string;
    name: string;
    email: string;
  };
  tasksCount: number;
  completedTasks: number;
  teamSize: number;
  createdAt: string;
  updatedAt: string;
}

interface Task {
  id: number;
  name: string;
  description: string;
  status: string;
  priority: string;
  assignedTo: string;
  startDate: string;
  endDate: string;
  progress: number;
}

export default function ProjectDetailsPage() {
  const { hasPermission } = useRBAC();
  const params = useParams();
  const projectId = params.id as string;
  const [project, setProject] = useState<ProjectDetails | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Mock data - replace with actual API calls
  useEffect(() => {
    const fetchProject = async () => {
      try {
        setIsLoading(true);

        // Mock project data
        const mockProject: ProjectDetails = {
          id: parseInt(projectId),
          name: "Office Building Complex",
          description: "Modern office building with parking facilities, featuring sustainable design elements and state-of-the-art infrastructure.",
          code: "PRJ-001",
          status: "IN_PROGRESS",
          startDate: "2024-01-15",
          endDate: "2024-12-31",
          actualStartDate: "2024-01-20",
          budget: 2500000,
          actualCost: 850000,
          progress: 35,
          location: "Downtown Business District, 123 Main St",
          clientName: "ABC Corporation",
          clientContact: "John Doe - john@abc-corp.com - (555) 123-4567",
          projectManager: {
            id: "1",
            name: "John Smith",
            email: "john.smith@company.com",
          },
          tasksCount: 45,
          completedTasks: 16,
          teamSize: 12,
          createdAt: "2024-01-10T00:00:00Z",
          updatedAt: "2024-01-25T00:00:00Z",
        };

        // Mock tasks data
        const mockTasks: Task[] = [
          {
            id: 1,
            name: "Foundation Work",
            description: "Excavation and foundation construction",
            status: "COMPLETED",
            priority: "HIGH",
            assignedTo: "Mike Johnson",
            startDate: "2024-01-20",
            endDate: "2024-02-15",
            progress: 100,
          },
          {
            id: 2,
            name: "Steel Structure",
            description: "Erect steel frame and structural elements",
            status: "IN_PROGRESS",
            priority: "HIGH",
            assignedTo: "Sarah Williams",
            startDate: "2024-02-16",
            endDate: "2024-04-30",
            progress: 60,
          },
          {
            id: 3,
            name: "Exterior Cladding",
            description: "Install exterior panels and windows",
            status: "TODO",
            priority: "MEDIUM",
            assignedTo: "Tom Brown",
            startDate: "2024-05-01",
            endDate: "2024-06-30",
            progress: 0,
          },
          {
            id: 4,
            name: "Interior Finishing",
            description: "Complete interior work and finishing",
            status: "TODO",
            priority: "MEDIUM",
            assignedTo: "Lisa Davis",
            startDate: "2024-07-01",
            endDate: "2024-10-31",
            progress: 0,
          },
        ];

        setProject(mockProject);
        setTasks(mockTasks);
      } catch (error) {
        console.error("Error fetching project:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProject();
  }, [projectId]);

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading project details...</div>;
  }

  if (!project) {
    return <div className="flex items-center justify-center h-64">Project not found.</div>;
  }

  // Get status badge variant
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "default";
      case "IN_PROGRESS":
        return "secondary";
      case "PLANNING":
        return "outline";
      case "ON_HOLD":
        return "destructive";
      case "CANCELLED":
        return "destructive";
      default:
        return "outline";
    }
  };

  // Get priority badge variant
  const getPriorityBadgeVariant = (priority: string) => {
    switch (priority) {
      case "HIGH":
        return "destructive";
      case "MEDIUM":
        return "secondary";
      case "LOW":
        return "outline";
      default:
        return "outline";
    }
  };

  const daysRemaining = Math.floor(
    (new Date(project.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/projects">
              ← Back to Projects
            </Link>
          </Button>
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
              <Badge variant={getStatusBadgeVariant(project.status)}>
                {project.status.replace("_", " ")}
              </Badge>
            </div>
            <p className="text-muted-foreground">
              {project.code} • {project.clientName}
            </p>
          </div>
        </div>
        {hasPermission("projects", "update") && (
          <Button asChild>
            <Link href={`/dashboard/projects/${project.id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Project
            </Link>
          </Button>
        )}
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{project.progress}%</div>
            <Progress value={project.progress} className="mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Budget Used</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${((project.actualCost / project.budget) * 100).toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              ${(project.actualCost / 1000000).toFixed(2)}M of ${(project.budget / 1000000).toFixed(2)}M
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Days Remaining</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{daysRemaining}</div>
            <p className="text-xs text-muted-foreground">
              Until deadline
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tasks</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {project.completedTasks}/{project.tasksCount}
            </div>
            <p className="text-xs text-muted-foreground">
              Tasks completed
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Size</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{project.teamSize}</div>
            <p className="text-xs text-muted-foreground">
              Active members
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Project Details */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="tasks">Tasks ({project.tasksCount})</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
              <TabsTrigger value="team">Team</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Project Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm">{project.description}</p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tasks" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Project Tasks</CardTitle>
                  <CardDescription>
                    Track progress and status of all project tasks
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {tasks.map((task) => (
                      <div key={task.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <h4 className="font-medium">{task.name}</h4>
                            <Badge variant={getPriorityBadgeVariant(task.priority)}>
                              {task.priority}
                            </Badge>
                            <Badge variant={getStatusBadgeVariant(task.status)}>
                              {task.status.replace("_", " ")}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {task.description}
                          </p>
                          <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
                            <span>Assigned to: {task.assignedTo}</span>
                            <span>Due: {new Date(task.endDate).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="w-24">
                          <div className="text-sm font-medium mb-1">{task.progress}%</div>
                          <Progress value={task.progress} />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="documents" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Project Documents</CardTitle>
                  <CardDescription>
                    Important documents and files related to this project
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
                    <p className="mt-2 text-muted-foreground">No documents uploaded yet.</p>
                    <Button className="mt-4">Upload Document</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="team" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Project Team</CardTitle>
                  <CardDescription>
                    Members working on this project
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <Users className="mx-auto h-12 w-12 text-muted-foreground" />
                    <p className="mt-2 text-muted-foreground">Team management coming soon.</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Project Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="text-sm font-medium">Project Manager</div>
                <div className="text-sm text-muted-foreground">{project.projectManager.name}</div>
                <div className="text-xs text-muted-foreground">{project.projectManager.email}</div>
              </div>
              <div>
                <div className="text-sm font-medium">Location</div>
                <div className="text-sm text-muted-foreground flex items-center">
                  <MapPin className="mr-1 h-3 w-3" />
                  {project.location}
                </div>
              </div>
              <div>
                <div className="text-sm font-medium">Client Contact</div>
                <div className="text-sm text-muted-foreground">{project.clientContact}</div>
              </div>
              <div>
                <div className="text-sm font-medium">Start Date</div>
                <div className="text-sm text-muted-foreground flex items-center">
                  <Calendar className="mr-1 h-3 w-3" />
                  {new Date(project.startDate).toLocaleDateString()}
                </div>
              </div>
              <div>
                <div className="text-sm font-medium">End Date</div>
                <div className="text-sm text-muted-foreground flex items-center">
                  <Calendar className="mr-1 h-3 w-3" />
                  {new Date(project.endDate).toLocaleDateString()}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href={`/dashboard/projects/${project.id}/tasks/new`}>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Add Task
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href={`/dashboard/projects/${project.id}/documents`}>
                  <FileText className="mr-2 h-4 w-4" />
                  View Documents
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href={`/dashboard/projects/${project.id}/settings`}>
                  <Settings className="mr-2 h-4 w-4" />
                  Project Settings
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}