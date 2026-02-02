import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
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
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

const mockUsers = [
  {
    name: "Hillary Gitonga",
    email: "admin@hilltech.ac",
    status: "Active",
    role: "Admin",
    joined: "2023-10-01",
  },
  {
    name: "John Comrade",
    email: "john.c@university.ac.ke",
    status: "Active",
    role: "User",
    joined: "2023-10-05",
  },
  {
    name: "Jane Scholar",
    email: "jane.s@university.ac.ke",
    status: "Active",
    role: "User",
    joined: "2023-10-12",
  },
  {
    name: "Peter Student",
    email: "peter.s@university.ac.ke",
    status: "Blocked",
    role: "User",
    joined: "2023-11-02",
  },
];

export default function UserManagementPage() {
  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-headline font-bold">User Management</h1>
        <p className="text-muted-foreground">
          View, manage, and restrict access for users of the app.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>
            A list of all users in your application.
          </CardDescription>
          <div className="relative pt-2">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search users by name or email..." className="pl-8" />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockUsers.map((user) => (
                <TableRow key={user.email}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Badge variant={user.status === "Active" ? "default" : "destructive"} className="bg-opacity-20 text-opacity-100 border-opacity-30">
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{user.role}</TableCell>
                  <TableCell>{user.joined}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="destructive" size="sm" disabled={user.role === 'Admin'}>
                      {user.status === 'Active' ? 'Block' : 'Unblock'}
                    </Button>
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
