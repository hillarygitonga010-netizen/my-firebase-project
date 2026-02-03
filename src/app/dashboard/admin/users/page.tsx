"use client";

import { useState } from "react";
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
import { Search, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const initialUsers = [
  {
    id: 1,
    name: "Hillary Gitonga",
    email: "admin@hilltech.ac",
    status: "Active",
    role: "Admin",
    joined: "2023-10-01",
    premium: true,
  },
  {
    id: 2,
    name: "John Comrade",
    email: "john.c@university.ac.ke",
    status: "Active",
    role: "User",
    joined: "2023-10-05",
    premium: true,
  },
  {
    id: 3,
    name: "Jane Scholar",
    email: "jane.s@university.ac.ke",
    status: "Active",
    role: "User",
    joined: "2023-10-12",
    premium: false,
  },
  {
    id: 4,
    name: "Peter Student",
    email: "peter.s@university.ac.ke",
    status: "Blocked",
    role: "User",
    joined: "2023-11-02",
    premium: false,
  },
];

export default function UserManagementPage() {
  const [users, setUsers] = useState(initialUsers);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  const handleTogglePremium = (userId: number) => {
    const user = users.find((u) => u.id === userId);
    if (!user) return;

    const isGranting = !user.premium;

    setUsers(users.map(u => 
      u.id === userId ? { ...u, premium: isGranting } : u
    ));

    toast({
        title: "Premium Access Updated",
        description: `${user.name} has been ${isGranting ? 'granted' : 'revoked from'} premium access.`,
    });
  };

  const handleToggleBlock = (userId: number) => {
    const user = users.find((u) => u.id === userId);
    if (!user) return;
    
    const isBlocking = user.status === 'Active';

    setUsers(users.map(u => 
      u.id === userId ? { ...u, status: isBlocking ? 'Blocked' : 'Active' } : u
    ));

    toast({
        title: `User ${isBlocking ? 'Blocked' : 'Unblocked'}`,
        description: `${user.name} has been successfully ${isBlocking ? 'blocked' : 'unblocked'}.`,
        variant: isBlocking ? 'destructive' : 'default',
      });
  };
  
  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-headline font-bold">User Management</h1>
        <p className="text-muted-foreground">
          View, manage, and grant premium access to application users.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>
            A list of all users in your application. Grant or revoke premium status manually.
          </CardDescription>
          <div className="relative pt-2">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search users by name or email..." 
              className="pl-8" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead className="hidden sm:table-cell">Status</TableHead>
                <TableHead className="hidden md:table-cell">Joined</TableHead>
                <TableHead>Premium</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="font-medium">{user.name}</div>
                    <div className="text-sm text-muted-foreground">{user.email}</div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge variant={user.status === "Active" ? "secondary" : "destructive"}>
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">{user.joined}</TableCell>
                  <TableCell>
                     <Badge variant={user.premium ? "default" : "outline"}>
                        <Star className="mr-1 h-3 w-3" />
                        {user.premium ? 'Premium' : 'Standard'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                       <Button 
                         variant={user.premium ? "outline" : "default"} 
                         size="sm" 
                         onClick={() => handleTogglePremium(user.id)}
                         disabled={user.role === 'Admin'}
                       >
                         {user.premium ? 'Revoke' : 'Grant'}
                       </Button>
                       <Button 
                         variant="destructive" 
                         size="sm" 
                         onClick={() => handleToggleBlock(user.id)}
                         disabled={user.role === 'Admin'}
                       >
                         {user.status === 'Active' ? 'Block' : 'Unblock'}
                       </Button>
                    </div>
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
