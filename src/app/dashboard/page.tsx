import Link from "next/link";
import {
  FlaskConical,
  BrainCircuit,
  BookText,
  FileQuestion,
  ImageIcon,
  Users,
  ArrowRight,
  MessageCircle,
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

const features = [
  {
    title: "AI Chat",
    description: "Chat with Hillbot for instant academic assistance.",
    href: "/dashboard/chat",
    icon: MessageCircle,
  },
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
    title: "Image Generator",
    description: "Create ethical images for your reports and presentations.",
    href: "/dashboard/image-generator",
    icon: ImageIcon,
  },
  {
    title: "User Management",
    description: "Admin-only: Manage user access and permissions.",
    href: "/dashboard/admin/users",
    icon: Users,
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-headline font-bold">Welcome back, Hillary!</h1>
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
      </div>
    </div>
  );
}
