'use client';

import Link from "next/link";
import { useState } from "react";
import {
  FlaskConical,
  BrainCircuit,
  BookText,
  FileQuestion,
  Users,
  ArrowRight,
  Star,
  Zap,
  ClipboardCheck,
  CalendarCheck,
  Loader2,
  GraduationCap,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUser } from "@/firebase";

const features = [
  {
    title: "Lab Report Generator",
    description: "Generate a humanized lab report from a photo of your notes.",
    href: "/dashboard/lab-report",
    icon: FlaskConical,
  },
  {
    title: "Problem Solver",
    description: "Get step-by-step solutions for chemistry & biology problems.",
    href: "/dashboard/problem-solver",
    icon: BrainCircuit,
  },
  {
    title: "Text Humanizer",
    description: "Rewrite AI-generated text to sound more natural.",
    href: "/dashboard/text-humanizer",
    icon: BookText,
  },
  {
    title: "Exam Predictor",
    description: "Upload lecture notes (PDF) to predict potential exam questions.",
    href: "/dashboard/exam-predictor",
    icon: FileQuestion,
  },
  {
    title: "Exam Solver",
    description: "Get marks-oriented answers for past papers and revision questions.",
    href: "/dashboard/exam-solver",
    icon: ClipboardCheck,
  },
  {
    title: "AI Study Planner",
    description: "Generate a personalized study plan with revision notes and practice questions.",
    href: "/dashboard/study-planner",
    icon: CalendarCheck,
  },
  {
    title: "Academic Tutor",
    description: "Get expert help on your questions using your own lecture notes.",
    href: "/dashboard/academic-tutor",
    icon: GraduationCap,
  },
  {
    title: "User Management",
    description: "Admin-only: Manage user access and permissions.",
    href: "/dashboard/admin/users",
    icon: Users,
  },
];

export default function DashboardPage() {
  const { toast } = useToast();
  const { user } = useUser();
  const [phone, setPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubscriptionClick = async () => {
    if (!phone.match(/^254\d{9}$/)) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid number in the format 2547XXXXXXXX.",
        variant: "destructive",
      });
      return;
    }
    if (!user) {
        toast({
            title: "Not Authenticated",
            description: "You must be logged in to subscribe.",
            variant: "destructive",
        });
        return;
    }

    setIsLoading(true);
    toast({
      title: "Processing Request...",
      description: "Please wait while we initiate the payment.",
    });

    try {
        // IMPORTANT: Replace with your actual cloud function URL
        const functionUrl = 'https://us-central1-hilltechacademicapp.cloudfunctions.net/createStkPush';
        
        const response = await fetch(functionUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                phone,
                amount: 500,
                plan: "Pro",
                uid: user.uid,
            }),
        });

        const data = await response.json();

        if (response.ok) {
             toast({
                title: "Check your phone!",
                description: "A prompt has been sent to your device. Please enter your M-Pesa PIN to complete the payment.",
             });
        } else {
            throw new Error(data.error || 'Failed to initiate payment.');
        }

    } catch (error: any) {
        console.error("STK Push error:", error);
        toast({
            title: "Payment Failed",
            description: error.message || "Could not initiate STK push. Please try again.",
            variant: "destructive",
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-headline font-bold">Welcome back!</h1>
        <p className="text-muted-foreground">
          Here are your AI academic tools. Ready to get started?
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <Card key={feature.href} className="flex flex-col">
            <CardHeader>
              <div className="flex items-center gap-4">
                <feature.icon className="h-8 w-8 text-primary" />
                <CardTitle className="font-headline">{feature.title}</CardTitle>
              </div>
              <CardDescription className="pt-2">{feature.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow"></CardContent>
            <CardFooter>
              <Button asChild className="w-full">
                <Link href={feature.href}>
                  Go to Tool <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        ))}

        <Dialog>
          <DialogTrigger asChild>
            <Card className="flex flex-col cursor-pointer ring-2 ring-primary/50 hover:ring-primary transition-all shadow-lg shadow-primary/10">
              <CardHeader>
                <div className="flex items-center gap-4">
                  <Star className="h-8 w-8 text-primary" />
                  <CardTitle className="font-headline text-primary">Unlock Premium</CardTitle>
                </div>
                <CardDescription className="pt-2">Get unlimited access, priority support, and exclusive features.</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow"></CardContent>
              <CardFooter>
                <Button className="w-full bg-gradient-to-r from-primary to-primary/80">
                  Upgrade Now <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 font-headline text-2xl">
                <Star className="text-primary"/>
                Premium Access
              </DialogTitle>
              <DialogDescription>
                Unlock all features and get unlimited usage for only Ksh 500 per month.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-4">
                <ul className="grid gap-3 text-left">
                    <li className="flex items-center"><Zap className="mr-2 h-4 w-4 text-primary" />Unlimited Lab Reports</li>
                    <li className="flex items-center"><Zap className="mr-2 h-4 w-4 text-primary" />Unlimited Problem Solving</li>
                    <li className="flex items-center"><Zap className="mr-2 h-4 w-4 text-primary" />Unlimited Exam Predictions</li>
                    <li className="flex items-center"><Zap className="mr-2 h-4 w-4 text-primary" />Unlimited Text Humanizing</li>
                    <li className="flex items-center"><Zap className="mr-2 h-4 w-4 text-primary" />24/7 Priority Support</li>
                </ul>
                 <div className="space-y-2">
                    <Label htmlFor="phone">M-Pesa Phone Number</Label>
                    <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="2547XXXXXXXX" />
                </div>
            </div>
            <DialogFooter className="sm:justify-start flex-col gap-2 pt-4">
                <Button size="lg" className="w-full" onClick={handleSubscriptionClick} disabled={isLoading}>
                  {isLoading ? <Loader2 className="animate-spin" /> : "Subscribe for Ksh 500/month"}
                </Button>
                <p className="text-xs text-muted-foreground text-center">You will be prompted on your phone to enter your M-Pesa PIN.</p>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
