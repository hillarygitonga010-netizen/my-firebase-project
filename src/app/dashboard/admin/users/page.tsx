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
                    This page is restricted to administrators. Your account does not have the required permissions.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 text-sm">
                <Alert>
                    <AlertTitle className="font-bold">How to Grant Admin Access</AlertTitle>
                    <AlertDescription>
                        <div className="text-left space-y-4 pt-2">
                            <p>
                                To view this page, your user account needs an `admin: true` custom claim in Firebase Authentication. This is a secure process that must be done from a trusted server environment or via a one-time script.
                            </p>
                            
                            <div className="p-4 bg-muted/50 rounded-md border border-dashed">
                                <h4 className="font-semibold text-foreground mb-2">Step 1: Get Your Service Account Key</h4>
                                <ol className="list-decimal list-inside pl-4 space-y-1">
                                    <li>Go to your <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="underline font-medium">Firebase Project Console</a>.</li>
                                    <li>Navigate to Project settings &rarr; Service accounts.</li>
                                    <li>Click <strong>Generate new private key</strong> and save the JSON file.</li>
                                    <li>Move this file to the root of your project and rename it to `serviceAccountKey.json`.</li>
                                </ol>
                            </div>
                            
                             <div className="p-4 bg-muted/50 rounded-md border border-dashed">
                                <h4 className="font-semibold text-foreground mb-2">Step 2: Configure and Run the Admin Script</h4>
                                <p>A script named <code className="bg-muted px-1 py-0.5 rounded text-xs">setAdmin.js</code> has been provided in your project's root directory.</p>
                                <ol className="list-decimal list-inside pl-4 mt-2 space-y-1">
                                    <li>Open the <code className="bg-muted px-1 py-0.5 rounded text-xs">setAdmin.js</code> file and ensure your email is set in the `ADMIN_EMAIL` variable.</li>
                                    <li>Open your terminal at the project root and run the command: <code className="bg-muted px-1 py-0.5 rounded text-xs">node setAdmin.js</code>.</li>
                                    <li>Look for the ✅ success message in your terminal.</li>
                                </ol>
                            </div>

                            <div className="p-4 bg-primary/10 rounded-md border border-primary/50">
                               <h4 className="font-semibold text-primary mb-2">Step 3: Refresh Your Session (Crucial!)</h4>
                                <p>After the script confirms success, you MUST <strong className="text-primary">log out</strong> of this web application and then <strong className="text-primary">log back in</strong>. This step is required for Firebase to issue a new ID token containing your admin claim, granting you access.</p>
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
    if (!isAdmin) {
      toast({
        variant: "destructive",
        title: "Permission Denied",
        description: "You do not have permission to perform this action.",
      });
      return;
    }

    setActionLoading(prev => ({ ...prev, [userId]: true }));

    let callableFn;
    let payload: any;

    if (action === 'grantTrials') {
        callableFn = httpsCallable(functions, 'grantUpgradedTrials');
        payload = { uid: userId };
    } else {
        const isBlocking = currentStatus === 'Active';
        const newStatus = isBlocking ? 'Blocked' : 'Active';
        callableFn = httpsCallable(functions, 'toggleUserBlock');
        payload = { targetUid: userId, newStatus };
    }

    toast({ title: "Processing Action...", description: "Please wait a moment." });

    try {
        const result = await callableFn(payload);
        toast({
            title: "Success",
            description: (result.data as any).message,
        });
    } catch (error: any) {
        console.error("Firebase Function Error:", error);
        let description = "An unknown error occurred. Please try again.";

        switch (error.code) {
            case 'permission-denied':
                description = "You do not have permission to perform this action.";
                break;
            case 'unauthenticated':
                description = "Authentication error. Please log in again.";
                break;
            case 'invalid-argument':
                 description = `Invalid input: ${error.message}`;
                 break;
            case 'not-found':
                description = `User not found. They may have been deleted.`;
                break;
            case 'internal':
                description = "An internal server error occurred. Please refresh and try again. If the problem persists, check the function logs.";
                break;
            default:
                description = error.message;
                break;
        }

        toast({
            variant: "destructive",
            title: "Action Failed",
            description: description,
        });
    } finally {
        setActionLoading(prev => ({ ...prev, [userId]: false }));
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
              {!usersLoading && filteredUsers?.map((userDoc) => {
                const joinedDate = userDoc.joined?.toDate ? userDoc.joined.toDate().toLocaleDateString() : (userDoc.joined || 'N/A');
                const status = userDoc.status ?? 'Active';
                const dailyTrials = userDoc.dailyTrials ?? 0;
                const maxDailyTrials = userDoc.maxDailyTrials ?? 2;
                const isLoading = actionLoading[userDoc.id];
                const isCurrentUser = userDoc.id === user?.uid;

                return (
                  <TableRow key={userDoc.id} className={isCurrentUser ? 'bg-primary/5' : ''}>
                    <TableCell>
                      <div className="font-medium">{userDoc.name}</div>
                      <div className="text-sm text-muted-foreground">{userDoc.email}</div>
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
                           onClick={() => handleAction(userDoc.id, 'grantTrials')}
                           disabled={isLoading || maxDailyTrials > 2}
                         >
                           {isLoading ? <Loader2 className="animate-spin" /> : 'Grant Trials'}
                         </Button>
                         <Button 
                           variant={status === 'Active' ? 'destructive' : 'secondary'}
                           size="sm" 
                           onClick={() => handleAction(userDoc.id, 'toggleBlock', status)}
                           disabled={isLoading || isCurrentUser}
                           title={isCurrentUser ? "Admins cannot block themselves" : ""}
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
