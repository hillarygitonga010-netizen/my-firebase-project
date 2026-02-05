"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  FlaskConical,
  BrainCircuit,
  BookText,
  FileQuestion,
  ShieldCheck,
  ChevronRight,
  User,
  Star,
  CalendarCheck,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Logo } from "@/components/logo";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LandingPage() {
  const { toast } = useToast();
  const [phone, setPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const hillaryProfile = PlaceHolderImages.find(
    (p) => p.id === "hillary-profile"
  );
  const heroBg = PlaceHolderImages.find((p) => p.id === "hero-background");
  const labReportImg = PlaceHolderImages.find(
    (p) => p.id === "lab-report-feature"
  );
  const problemSolverImg = PlaceHolderImages.find(
    (p) => p.id === "problem-solver-feature"
  );
  const examPredictorImg = PlaceHolderImages.find(
    (p) => p.id === "exam-predictor-feature"
  );
  const studyPlannerImg = PlaceHolderImages.find(
    (p) => p.id === "study-planner-feature"
  );

  const features = [
    {
      icon: FlaskConical,
      title: "Lab Report Generation",
      description:
        "Upload photos of your lab notes or procedures and get a complete, humanized lab report in the official Kenyan university format.",
      image: labReportImg,
    },
    {
      icon: BrainCircuit,
      title: "AI Problem Solver",
      description:
        "Stuck on a chemistry or biology problem? Get instant, step-by-step solutions and clear explanations to master complex topics.",
      image: problemSolverImg,
    },
    {
      icon: FileQuestion,
      title: "Exam Question Prediction",
      description:
        "Analyze your lecture notes by uploading a PDF and let our AI predict likely exam questions, helping you focus your studies.",
      image: examPredictorImg,
    },
    {
      icon: CalendarCheck,
      title: "AI Study Planner",
      description: "Get a personalized study plan, revision notes, and practice questions to optimize your study sessions.",
      image: studyPlannerImg,
    },
  ];

  const handleSubscriptionClick = async () => {
    if (!phone.match(/^254\d{9}$/)) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid number in the format 2547XXXXXXXX.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    toast({
      title: "Processing Request...",
      description: "Please login to complete your subscription.",
    });

    // In a real app, you would redirect to login and then trigger payment
    setTimeout(() => {
        setIsLoading(false);
        toast({
            title: "Please Log In",
            description: "Log in or sign up to complete your subscription.",
            action: <Button asChild><Link href="/login">Login</Link></Button>
        });
    }, 2000);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 max-w-screen-2xl items-center">
          <div className="mr-4 flex">
            <Link href="/" className="mr-6 flex items-center space-x-2">
              <Logo />
              <span className="font-bold font-headline sm:inline-block">
                Hill Tech Academic App
              </span>
            </Link>
          </div>
          <div className="flex flex-1 items-center justify-end space-x-2">
            <nav className="flex items-center">
              <Button asChild variant="ghost">
                <Link href="/login">
                  Log In
                </Link>
              </Button>
              <Button asChild>
                <Link href="/signup">
                  Get Started <ChevronRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </nav>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <section className="relative w-full py-20 md:py-32 lg:py-40">
          {heroBg && (
            <Image
              src={heroBg.imageUrl}
              alt={heroBg.description}
              data-ai-hint={heroBg.imageHint}
              fill
              priority
              className="absolute inset-0 -z-10 object-cover opacity-10"
            />
          )}
          <div className="container px-4 md:px-6">
            <div className="mx-auto grid max-w-5xl items-center gap-6 lg:grid-cols-2 lg:gap-12">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="font-headline text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                    Your AI-Powered Academic Co-pilot
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    Generate flawless lab reports, solve complex problems, and
                    ace your exams. Built for Education Science students at
                    Kenyan universities.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg">
                    <Link href="/signup">
                      Start Your Free Trial
                    </Link>
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  One free trial per day. No credit card required.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="w-full bg-background py-12 md:py-24">
          <div className="container px-4 md:px-6">
            <div className="mx-auto flex max-w-5xl flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">
                  Key Features
                </div>
                <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">
                  Smarter, Not Harder Studying
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Leverage the power of AI to streamline your academic workflow,
                  from lab work to exam preparation.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 py-12 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <Card
                  key={feature.title}
                  className="overflow-hidden transition-all hover:scale-[1.02] hover:shadow-primary/20 hover:shadow-lg"
                >
                  {feature.image && (
                    <Image
                      src={feature.image.imageUrl}
                      alt={feature.image.description}
                      data-ai-hint={feature.image.imageHint}
                      width={600}
                      height={400}
                      className="h-48 w-full object-cover"
                    />
                  )}
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <feature.icon className="h-6 w-6 text-primary" />
                      <span className="font-headline">{feature.title}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
        
        <section id="about" className="w-full py-12 md:py-24 lg:py-32 bg-muted/20">
          <div className="container grid items-center justify-center gap-4 px-4 text-center md:px-6">
            <div className="space-y-3">
              <h2 className="font-headline text-3xl font-bold tracking-tighter md:text-4xl/tight">
                Meet the Creator
              </h2>
              <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                A student-led initiative to empower comrades with technology.
              </p>
            </div>
            <div className="mx-auto flex max-w-lg items-center gap-6 rounded-lg bg-card p-6 shadow-lg">
                <Avatar className="h-24 w-24 border-2 border-primary">
                  {hillaryProfile && <AvatarImage src={hillaryProfile.imageUrl} alt="Hillary Gitonga" data-ai-hint={hillaryProfile.imageHint} />}
                  <AvatarFallback>HG</AvatarFallback>
                </Avatar>
              <div className="text-left">
                <h3 className="font-headline text-2xl font-bold">Hillary Gitonga</h3>
                <p className="text-primary">B.Ed. (Science) Student</p>
                <p className="text-muted-foreground">Meru University of Science and Technology</p>
                <p className="mt-2 text-sm text-foreground/80">
                  Founder of the 'Comrade Project', an initiative dedicated to teaching valuable tech skills to fellow students.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="pricing" className="w-full py-12 md:py-24 lg:py-32">
          <div className="container grid items-center justify-center gap-4 px-4 text-center md:px-6">
            <div className="space-y-3">
              <h2 className="font-headline text-3xl font-bold tracking-tighter md:text-4xl/tight">
                Simple, Transparent Pricing
              </h2>
              <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Unlock unlimited access to all features.
              </p>
            </div>
            <div className="mx-auto w-full max-w-sm">
             <Dialog>
                <DialogTrigger asChild>
                    <Card className="border-2 border-primary shadow-2xl shadow-primary/20 cursor-pointer">
                        <CardHeader>
                        <CardTitle className="font-headline">Pro Plan</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                        <div className="text-4xl font-bold">
                            Ksh 500<span className="text-lg font-normal text-muted-foreground">/month</span>
                        </div>
                        <ul className="grid gap-2 text-left text-muted-foreground">
                            <li className="flex items-center"><Star className="mr-2 h-4 w-4 text-primary" />Unlimited Reports</li>
                            <li className="flex items-center"><Star className="mr-2 h-4 w-4 text-primary" />Unlimited Problem Solving</li>
                            <li className="flex items-center"><Star className="mr-2 h-4 w-4 text-primary" />Unlimited Exam Predictions</li>
                            <li className="flex items-center"><Star className="mr-2 h-4 w-4 text-primary" />Unlimited Text Humanizing</li>
                        </ul>
                        <Button size="lg">
                            Upgrade Now
                        </Button>
                        <p className="text-xs text-muted-foreground">Get started by creating an account.</p>
                        </CardContent>
                    </Card>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                     <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 font-headline text-2xl">
                            <Star className="text-primary"/>
                            Subscribe to Premium
                        </DialogTitle>
                         <DialogDescription>
                            To subscribe, please create an account or log in first. Then you can complete your payment.
                         </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="sm:justify-start flex-col gap-2 pt-4">
                        <Button asChild size="lg">
                            <Link href="/signup">Create an Account</Link>
                        </Button>
                        <Button asChild size="lg" variant="outline">
                             <Link href="/login">Log In</Link>
                        </Button>
                    </DialogFooter>
                </DialogContent>
             </Dialog>
            </div>
          </div>
        </section>

      </main>
      <footer className="border-t">
        <div className="container flex flex-col items-center justify-between gap-4 py-10 md:h-24 md:flex-row md:py-0">
          <div className="flex flex-col items-center gap-4 px-8 md:flex-row md:gap-2 md:px-0">
            <Logo />
            <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
              Built by{" "}
              <a
                href="https://hilltech.ac/"
                target="_blank"
                rel="noreferrer"
                className="font-medium underline underline-offset-4"
              >
                Hillary Gitonga
              </a>
              . The source code is private.
            </p>
          </div>
          <p className="text-center text-sm text-muted-foreground md:text-left">
            &copy; {new Date().getFullYear()} Hill Tech. All Rights Reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
