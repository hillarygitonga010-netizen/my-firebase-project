"use client";

import { useState, useEffect } from "react";
import { getFunctions, httpsCallable } from "firebase/functions";
import { useCollection, useFirestore, useUser } from "@/firebase";
import { collection } from "firebase/firestore";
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
import { Search, ShieldAlert, Loader2, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type AppUser = {
  id: string;
  name: string;
  email: string;
  status?: "Active" | "Blocked";
  role?: "Admin" | "User";
  joined?: any; // Firestore Timestamp or string
  isPremium?: boolean;
  dailyTrials?: number;
  maxDailyTrials?: number;
};

// Component to show when user is not an admin
const AccessDenied = () => (
    <div className="container mx-auto p-4 space-y-6 flex items-center justify-center min-h-[calc(100vh-200px)]">
        <Card className="max-w-3xl w-full">
            <CardHeader className="text-center">
                <div className="mx-auto bg-destructive/20 rounded-full p-3 w-fit">
                    <ShieldAlert className="h-10 w-10 text-destructive" />
                </div>
                <CardTitle className="text-destructive">Access Denied: Admin Role Required</CardTitle>
                <CardDescription>
                    This page is restricted to administrators. Your account does not currently have admin privileges.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 text-sm">
                <Alert>
                    <AlertTitle className="font-bold">How to Grant Yourself Admin Access</AlertTitle>
                    <AlertDescription>
                        <div className="text-left space-y-4 pt-2">
                            <p>
                                To view this page, your user account needs an 'admin' flag. This is a secure process that must be done from your development machine. Please follow these steps precisely.
                            </p>
                            
                            <div className="p-4 bg-muted/50 rounded-md border border-dashed">
                                <h4 className="font-semibold text-foreground mb-2">Step 1: Get Your Service Account Key</h4>
                                <ol className="list-decimal list-inside pl-4 space-y-1">
                                    <li>Go to your <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="underline font-medium">Firebase Project Console</a>.</li>
                                    <li>Navigate to Project settings &rarr; Service accounts.</li>
                                    <li>Click <strong>Generate new private key</strong> and download the JSON file.</li>
                                    <li>Move the downloaded file to the root of this project and rename it to `serviceAccountKey.json`.</li>
                                </ol>
                            </div>
                            
                             <div className="p-4 bg-muted/50 rounded-md border border-dashed">
                                <h4 className="font-semibold text-foreground mb-2">Step 2: Configure and Run the Admin Script</h4>
                                <p>A script named <code className="bg-muted px-1 py-0.5 rounded text-xs">setAdmin.js</code> has been provided in your project's root directory.</p>
                                <ol className="list-decimal list-inside pl-4 mt-2 space-y-1">
                                    <li>Open the <code className="bg-muted px-1 py-0.5 rounded text-xs">setAdmin.js</code> file and replace the placeholder email with your own admin email address.</li>
                                    <li>Open your terminal at the project root and run the command: <code className="bg-muted px-1 py-0.5 rounded text-xs">node setAdmin.js</code>.</li>
                                    <li>Look for the ✅ success message in your terminal.</li>
                                </ol>
                            </div>

                            <div className="p-4 bg-primary/10 rounded-md border border-primary/50">
                               <h4 className="font-semibold text-primary mb-2">Step 3: Refresh Your Authentication (Crucial!)</h4>
                                <p>After the script confirms success, you MUST <strong className="text-primary">log out</strong> of this web application and then <strong className="text-primary">log back in</strong>. This step is required for your new admin role to be applied to your session.</p>
                            </div>
                        </div>
                    </AlertDescription>
                </Alert>
            </CardContent>
        </Card>
    </div>
);


export default function UserManagementPage() {
  const { user, loading: userLoading } = useUser();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isCheckingAdmin, setIsCheckingAdmin] = useState(true);
  const [actionLoading, setActionLoading] = useState<Record<string, boolean>>({});

  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const firestore = useFirestore();
  const functions = getFunctions();

  // Check for admin claim
  useEffect(() => {
    if (user) {
      setIsCheckingAdmin(true);
      user.getIdTokenResult()
        .then((idTokenResult) => {
          setIsAdmin(idTokenResult.claims.admin === true);
        })
        .catch(() => {
            setIsAdmin(false);
        })
        .finally(() => {
            setIsCheckingAdmin(false);
        });
    } else if (!userLoading) {
      setIsAdmin(false);
      setIsCheckingAdmin(false);
    }
  }, [user, userLoading]);

  const usersCollection = isAdmin ? collection(firestore, 'users') : null;
  const { data: users, loading: usersLoading } = useCollection(usersCollection);

  const handleAction = async (userId: string, action: 'grantTrials' | 'toggleBlock', currentStatus?: string) => {
    if (!isAdmin) return;
    setActionLoading(prev => ({...prev, [userId]: true}));

    let callableFn;
    let payload: any;
    let toastMessage = "";

    if (action === 'grantTrials') {
      callableFn = httpsCallable(functions, 'grantUpgradedTrials');
      payload = { uid: userId };
      toastMessage = "Upgrading trials...";
    } else { // toggleBlock
      const isBlocking = currentStatus === 'Active';
      const newStatus = isBlocking ? 'Blocked' : 'Active';
      callableFn = httpsCallable(functions, 'toggleUserBlock');
      payload = { targetUid: userId, newStatus };
      toastMessage = `${isBlocking ? 'Blocking' : 'Unblocking'} user...`;
    }

    toast({ title: toastMessage, description: "Please wait a moment." });

    try {
        const result = await callableFn(payload);
        toast({
            title: "Success",
            description: (result.data as any).message,
            variant: action === 'toggleBlock' && currentStatus === 'Active' ? 'destructive' : 'default',
        });
    } catch (e: any) {
        toast({
            variant: "destructive",
            title: "Action Failed",
            description: e.message || "Could not complete the action.",
        });
    } finally {
        setActionLoading(prev => ({...prev, [userId]: false}));
    }
  };
  
  const filteredUsers = users?.filter(user => 
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  ) as AppUser[] | undefined;
  
  const renderLoadingState = () => (
    [...Array(4)].map((_, i) => (
        <TableRow key={i}>
            <TableCell><Skeleton className="h-5 w-24 mb-2" /><Skeleton className="h-4 w-32" /></TableCell>
            <TableCell className="hidden sm:table-cell"><Skeleton className="h-6 w-16" /></TableCell>
            <TableCell><Skeleton className="h-5 w-20" /></TableCell>
            <TableCell className="hidden md:table-cell"><Skeleton className="h-5 w-20" /></TableCell>
            <TableCell className="text-right"><div className="flex items-center justify-end gap-2"><Skeleton className="h-8 w-20" /><Skeleton className="h-8 w-20" /></div></TableCell>
        </TableRow>
    ))
  );

  if (isCheckingAdmin || userLoading) {
      return (
        <div className="container mx-auto p-4 flex items-center justify-center min-h-[calc(100vh-200px)]">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      )
  }

  if (!isAdmin) {
      return <AccessDenied />;
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-headline font-bold">User Management</h1>
        <p className="text-muted-foreground">
          View, manage, block, and grant premium access to application users.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>A list of all users in your application.</CardDescription>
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
                <TableHead>Trials</TableHead>
                <TableHead className="hidden md:table-cell">Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usersLoading && renderLoadingState()}
              {!usersLoading && filteredUsers?.map((user) => {
                const joinedDate = user.joined?.toDate ? user.joined.toDate().toLocaleDateString() : (user.joined || 'N/A');
                const status = user.status ?? 'Active';
                const dailyTrials = user.dailyTrials ?? 0;
                const maxDailyTrials = user.maxDailyTrials ?? 2;
                const isLoading = actionLoading[user.id];

                return (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="font-medium">{user.name}</div>
                      <div className="text-sm text-muted-foreground">{user.email}</div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge variant={status === "Active" ? "secondary" : "destructive"}>{status}</Badge>
                    </TableCell>
                    <TableCell>
                       <Badge variant={maxDailyTrials > 2 ? "default" : "outline"}><Zap className="mr-1 h-3 w-3" />{dailyTrials} / {maxDailyTrials}</Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{joinedDate}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                         <Button 
                           variant="outline" 
                           size="sm" 
                           onClick={() => handleAction(user.id, 'grantTrials')}
                           disabled={isLoading || maxDailyTrials > 2}
                         >
                           {isLoading ? <Loader2 className="animate-spin" /> : 'Grant Trials'}
                         </Button>
                         <Button 
                           variant="destructive" 
                           size="sm" 
                           onClick={() => handleAction(user.id, 'toggleBlock', status)}
                           disabled={isLoading}
                         >
                            {isLoading ? <Loader2 className="animate-spin" /> : (status === 'Active' ? 'Block' : 'Unblock')}
                         </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
