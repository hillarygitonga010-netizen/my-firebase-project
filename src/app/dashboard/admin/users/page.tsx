"use client";

import { useState } from "react";
import { collection, doc, updateDoc } from "firebase/firestore";
import { useCollection, useFirestore } from "@/firebase";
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
import { Search, Star, UserX } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

type AppUser = {
  id: string;
  name: string;
  email: string;
  status?: "Active" | "Blocked";
  role?: "Admin" | "User";
  joined?: any; // Firestore Timestamp or string
  isPremium?: boolean;
};

export default function UserManagementPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const firestore = useFirestore();

  const usersCollection = collection(firestore, 'users');
  const { data: users, loading } = useCollection(usersCollection);

  const handleTogglePremium = async (userId: string, currentPremium: boolean) => {
    const user = users?.find((u) => u.id === userId) as AppUser | undefined;
    if (!user) return;

    const isGranting = !currentPremium;
    const userDocRef = doc(firestore, 'users', userId);

    try {
        await updateDoc(userDocRef, { isPremium: isGranting, plan: isGranting ? 'Pro' : 'Free' });
        toast({
            title: "Premium Access Updated",
            description: `${user.name} has been ${isGranting ? 'granted' : 'revoked from'} premium access.`,
        });
    } catch (e: any) {
        toast({
            variant: "destructive",
            title: "Update Failed",
            description: e.message || "Could not update premium status.",
        });
    }
  };

  const handleToggleBlock = async (userId: string, currentStatus: string) => {
    const user = users?.find((u) => u.id === userId) as AppUser | undefined;
    if (!user) return;
    
    const isBlocking = currentStatus === 'Active';
    const newStatus = isBlocking ? 'Blocked' : 'Active';
    const userDocRef = doc(firestore, 'users', userId);

    try {
        await updateDoc(userDocRef, { status: newStatus });
        toast({
            title: `User ${isBlocking ? 'Blocked' : 'Unblocked'}`,
            description: `${user.name} has been successfully ${isBlocking ? 'blocked' : 'unblocked'}.`,
            variant: isBlocking ? 'destructive' : 'default',
          });
    } catch (e: any) {
        toast({
            variant: "destructive",
            title: "Update Failed",
            description: e.message || "Could not update user status.",
        });
    }
  };
  
  const filteredUsers = users?.filter(user => 
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  ) as AppUser[] | undefined;
  
  const renderLoadingState = () => (
    [...Array(4)].map((_, i) => (
        <TableRow key={i}>
            <TableCell>
                <Skeleton className="h-5 w-24 mb-2" />
                <Skeleton className="h-4 w-32" />
            </TableCell>
            <TableCell className="hidden sm:table-cell">
                <Skeleton className="h-6 w-16" />
            </TableCell>
            <TableCell className="hidden md:table-cell">
                <Skeleton className="h-5 w-20" />
            </TableCell>
            <TableCell>
                <Skeleton className="h-6 w-24" />
            </TableCell>
            <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-8 w-20" />
                </div>
            </TableCell>
        </TableRow>
    ))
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
              {loading && renderLoadingState()}
              {!loading && filteredUsers && filteredUsers.length > 0 && filteredUsers.map((user) => {
                const joinedDate = user.joined?.toDate ? user.joined.toDate().toLocaleDateString() : (user.joined || 'N/A');
                const status = user.status ?? 'Active';
                const isPremium = user.isPremium ?? false;

                return (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="font-medium">{user.name}</div>
                      <div className="text-sm text-muted-foreground">{user.email}</div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge variant={status === "Active" ? "secondary" : "destructive"}>
                        {status}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{joinedDate}</TableCell>
                    <TableCell>
                       <Badge variant={isPremium ? "default" : "outline"}>
                          <Star className="mr-1 h-3 w-3" />
                          {isPremium ? 'Premium' : 'Standard'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                         <Button 
                           variant={isPremium ? "outline" : "default"} 
                           size="sm" 
                           onClick={() => handleTogglePremium(user.id, isPremium)}
                         >
                           {isPremium ? 'Revoke' : 'Grant'}
                         </Button>
                         <Button 
                           variant="destructive" 
                           size="sm" 
                           onClick={() => handleToggleBlock(user.id, status)}
                         >
                           {status === 'Active' ? 'Block' : 'Unblock'}
                         </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
              {!loading && (!filteredUsers || filteredUsers.length === 0) && (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                        <UserX className="mx-auto h-8 w-8 text-muted-foreground" />
                        <p className="mt-2 text-muted-foreground">No users found.</p>
                        <p className="text-sm text-muted-foreground">As users sign up, they will appear here.</p>
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
