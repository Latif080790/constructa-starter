"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRBAC } from "@/components/providers/rbac-provider";
import { Plus, Edit, Trash2, Users, Shield } from "lucide-react";
import { UserRole } from "@/lib/rbac";

interface Role {
  id: number;
  name: UserRole;
  description?: string;
  permissions: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

interface UserWithRoles {
  id: string;
  name: string;
  email: string;
  roles: Role[];
}

export default function RoleManagementPage() {
  const { isAdmin, isLoading } = useRBAC();
  const [roles, setRoles] = useState<Role[]>([]);
  const [users, setUsers] = useState<UserWithRoles[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserWithRoles | null>(null);
  const [newRole, setNewRole] = useState({
    name: "" as UserRole,
    description: "",
    permissions: {},
  });

  // Mock data - replace with actual API calls
  useEffect(() => {
    const mockRoles: Role[] = [
      {
        id: 1,
        name: "ADMIN",
        description: "Full system access",
        permissions: { all: true },
        createdAt: "2024-01-01T00:00:00Z",
        updatedAt: "2024-01-01T00:00:00Z",
      },
      {
        id: 2,
        name: "PROJECT_MANAGER",
        description: "Can manage projects and tasks",
        permissions: { projects: ["create", "read", "update"], tasks: ["create", "read", "update", "delete"] },
        createdAt: "2024-01-01T00:00:00Z",
        updatedAt: "2024-01-01T00:00:00Z",
      },
      {
        id: 3,
        name: "ACCOUNTANT",
        description: "Can manage financial data",
        permissions: { finance: ["create", "read", "update", "delete"], accounts: ["create", "read", "update", "delete"] },
        createdAt: "2024-01-01T00:00:00Z",
        updatedAt: "2024-01-01T00:00:00Z",
      },
    ];

    const mockUsers: UserWithRoles[] = [
      {
        id: "1",
        name: "John Doe",
        email: "john@example.com",
        roles: [mockRoles[0]], // ADMIN
      },
      {
        id: "2",
        name: "Jane Smith",
        email: "jane@example.com",
        roles: [mockRoles[1]], // PROJECT_MANAGER
      },
      {
        id: "3",
        name: "Mike Johnson",
        email: "mike@example.com",
        roles: [mockRoles[2]], // ACCOUNTANT
      },
    ];

    setRoles(mockRoles);
    setUsers(mockUsers);
  }, []);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">You don't have permission to access this page.</p>
      </div>
    );
  }

  const handleCreateRole = () => {
    // Create new role logic
    const role: Role = {
      id: roles.length + 1,
      name: newRole.name,
      description: newRole.description,
      permissions: newRole.permissions,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setRoles([...roles, role]);
    setNewRole({ name: "" as UserRole, description: "", permissions: {} });
    setIsCreateDialogOpen(false);
  };

  const handleAssignRole = (userId: string, roleId: number) => {
    // Assign role to user logic
    const user = users.find(u => u.id === userId);
    const role = roles.find(r => r.id === roleId);
    if (user && role && !user.roles.some(r => r.id === roleId)) {
      setUsers(users.map(u =>
        u.id === userId
          ? { ...u, roles: [...u.roles, role] }
          : u
      ));
    }
  };

  const handleRemoveRole = (userId: string, roleId: number) => {
    // Remove role from user logic
    setUsers(users.map(u =>
      u.id === userId
        ? { ...u, roles: u.roles.filter(r => r.id !== roleId) }
        : u
    ));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Role Management</h1>
          <p className="text-muted-foreground">
            Manage user roles and permissions for the construction management system
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Role
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Role</DialogTitle>
              <DialogDescription>
                Define a new role with specific permissions
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="role-name">Role Name</Label>
                <Select
                  value={newRole.name}
                  onValueChange={(value) => setNewRole({ ...newRole, name: value as UserRole })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select role type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMIN">Admin</SelectItem>
                    <SelectItem value="PROJECT_MANAGER">Project Manager</SelectItem>
                    <SelectItem value="ACCOUNTANT">Accountant</SelectItem>
                    <SelectItem value="SITE_ENGINEER">Site Engineer</SelectItem>
                    <SelectItem value="CONTRACTOR">Contractor</SelectItem>
                    <SelectItem value="VIEWER">Viewer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="role-description">Description</Label>
                <Textarea
                  id="role-description"
                  value={newRole.description}
                  onChange={(e) => setNewRole({ ...newRole, description: e.target.value })}
                  placeholder="Describe the role and its responsibilities"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateRole} disabled={!newRole.name}>
                  Create Role
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Roles Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {roles.map((role) => (
          <Card key={role.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{role.name}</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{role.name}</div>
              <p className="text-xs text-muted-foreground">
                {role.description || "No description available"}
              </p>
              <div className="mt-2">
                <Badge variant={role.name === "ADMIN" ? "destructive" : "secondary"}>
                  {role.name}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Users and Roles Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            User Role Assignments
          </CardTitle>
          <CardDescription>
            View and manage role assignments for all users
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Current Roles</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {user.roles.map((role) => (
                        <Badge key={role.id} variant="outline">
                          {role.name}
                        </Badge>
                      ))}
                      {user.roles.length === 0 && (
                        <span className="text-muted-foreground text-sm">No roles assigned</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Dialog
                      open={isAssignDialogOpen && selectedUser?.id === user.id}
                      onOpenChange={(open) => {
                        setIsAssignDialogOpen(open);
                        if (open) setSelectedUser(user);
                        else setSelectedUser(null);
                      }}
                    >
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          Manage Roles
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Manage Roles for {user.name}</DialogTitle>
                          <DialogDescription>
                            Assign or remove roles for this user
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <h4 className="text-sm font-medium mb-2">Current Roles:</h4>
                            <div className="flex flex-wrap gap-2">
                              {user.roles.map((role) => (
                                <div key={role.id} className="flex items-center gap-1">
                                  <Badge variant="secondary">{role.name}</Badge>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleRemoveRole(user.id, role.id)}
                                    className="h-6 w-6 p-0"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div>
                            <h4 className="text-sm font-medium mb-2">Assign New Role:</h4>
                            <Select
                              onValueChange={(roleId) => {
                                handleAssignRole(user.id, parseInt(roleId));
                              }}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select a role to assign" />
                              </SelectTrigger>
                              <SelectContent>
                                {roles
                                  .filter((role) => !user.roles.some((userRole) => userRole.id === role.id))
                                  .map((role) => (
                                    <SelectItem key={role.id} value={role.id.toString()}>
                                      {role.name}
                                    </SelectItem>
                                  ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="flex justify-end">
                            <Button variant="outline" onClick={() => setIsAssignDialogOpen(false)}>
                              Close
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}