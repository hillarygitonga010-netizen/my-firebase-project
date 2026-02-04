'use client';

import { useState } from 'react';
import {
  generateStudyPlan,
  type GenerateStudyPlanInput,
  type GenerateStudyPlanOutput,
} from '@/ai/flows/generate-study-plan';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import {
  Loader2,
  CalendarCheck,
  PlusCircle,
  Trash2,
  BookCopy,
  Lightbulb,
  ClipboardList,
  Target,
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { ExportControls } from '@/components/export-controls';

export default function StudyPlannerPage() {
  const [courses, setCourses] = useState(['']);
  const [deadlines, setDeadlines] = useState([{ task: '', date: '' }]);
  const [revisionTopics, setRevisionTopics] = useState('');
  const [academicLevel, setAcademicLevel] = useState<
    'Undergraduate' | 'Diploma' | 'Postgraduate'
  >('Undergraduate');
  const [isLoading, setIsLoading] = useState(false);
  const [output, setOutput] = useState<GenerateStudyPlanOutput | null>(null);
  const { toast } = useToast();

  const handleAddCourse = () => setCourses([...courses, '']);
  const handleCourseChange = (index: number, value: string) => {
    const newCourses = [...courses];
    newCourses[index] = value;
    setCourses(newCourses);
  };
  const handleRemoveCourse = (index: number) => {
    const newCourses = courses.filter((_, i) => i !== index);
    setCourses(newCourses);
  };

  const handleAddDeadline = () => setDeadlines([...deadlines, { task: '', date: '' }]);
  const handleDeadlineChange = (
    index: number,
    field: 'task' | 'date',
    value: string
  ) => {
    const newDeadlines = [...deadlines];
    newDeadlines[index][field] = value;
    setDeadlines(newDeadlines);
  };
  const handleRemoveDeadline = (index: number) => {
    const newDeadlines = deadlines.filter((_, i) => i !== index);
    setDeadlines(newDeadlines);
  };

  const handleSubmit = async () => {
    if (courses.every((c) => c.trim() === '')) {
      toast({
        title: 'No courses provided',
        description: 'Please enter at least one course or subject.',
        variant: 'destructive',
      });
      return;
    }
    setIsLoading(true);
    setOutput(null);

    try {
      const input: GenerateStudyPlanInput = {
        courseList: courses.filter((c) => c.trim() !== ''),
        academicLevel,
      };
      if (deadlines.some((d) => d.task.trim() !== '' && d.date.trim() !== '')) {
        input.deadlines = deadlines.filter(
          (d) => d.task.trim() !== '' && d.date.trim() !== ''
        );
      }
      if (revisionTopics.trim() !== '') {
        input.revisionTopics = revisionTopics
          .split(',')
          .map((t) => t.trim());
      }
      const result = await generateStudyPlan(input);
      setOutput(result);
    } catch (error) {
      console.error('Error generating study plan:', error);
      toast({
        title: 'Generation Failed',
        description: 'An error occurred while creating your study plan.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatContentForExport = (data: GenerateStudyPlanOutput | null): string => {
    if (!data) return '';
    let content = `
# AI Study Plan

## Study Schedule
**Priorities:** ${data.studyPlan.priorities.join(', ')}
${data.studyPlan.schedule.map(day => `
### ${day.day}
${day.activities.map(act => `- ${act}`).join('\n')}
`).join('\n')}

---

## Revision Notes
${data.revisionNotes.map(note => `
### ${note.topic}
${note.summary}
`).join('\n')}

---

## Practice Questions
${data.practiceQuestions.map(item => `
### ${item.topic}
${item.questions.map((q, i) => `
**Q${i + 1}:** ${q.question}
**A:** ${q.answer}
${q.explanation ? `*Explanation:* ${q.explanation}` : ''}
`).join('\n')}

**Common Mistakes:** ${item.commonMistakes}
`).join('\n')}

---

## Progress Tracker
**Next Focus Areas:** ${data.progressTracker.nextFocusAreas.join(', ')}

---

## Study Tips
${data.studyTips.map(tip => `- ${tip}`).join('\n')}
`;
    return content;
};


  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-headline font-bold">AI Study Companion</h1>
        <p className="text-muted-foreground">
          Generate a personalized study plan, revision notes, and practice questions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Input Column */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>1. Your Academic Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Courses */}
              <div>
                <Label>Courses / Subjects</Label>
                {courses.map((course, index) => (
                  <div key={index} className="flex items-center gap-2 mt-2">
                    <Input
                      value={course}
                      onChange={(e) => handleCourseChange(index, e.target.value)}
                      placeholder={`e.g., Organic Chemistry`}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveCourse(index)}
                      disabled={courses.length === 1}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={handleAddCourse} className="mt-2">
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Course
                </Button>
              </div>

              {/* Academic Level */}
              <div>
                <Label htmlFor="academicLevel">Academic Level</Label>
                <Select
                  value={academicLevel}
                  onValueChange={(value) =>
                    setAcademicLevel(value as 'Undergraduate' | 'Diploma' | 'Postgraduate')
                  }
                >
                  <SelectTrigger id="academicLevel">
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Diploma">Diploma</SelectItem>
                    <SelectItem value="Undergraduate">Undergraduate</SelectItem>
                    <SelectItem value="Postgraduate">Postgraduate</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Revision Topics */}
              <div>
                <Label htmlFor="revisionTopics">Topics to Revise (Optional)</Label>
                <Textarea
                  id="revisionTopics"
                  value={revisionTopics}
                  onChange={(e) => setRevisionTopics(e.target.value)}
                  placeholder="Enter topics separated by commas, e.g., Photosynthesis, Mitosis, Chemical Bonding"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>2. Deadlines (Optional)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {deadlines.map((deadline, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-2 items-end">
                  <div className='md:col-span-2 grid grid-cols-2 gap-2'>
                    <div>
                        <Label htmlFor={`task-${index}`}>Exam/Assignment</Label>
                        <Input
                            id={`task-${index}`}
                            value={deadline.task}
                            onChange={(e) => handleDeadlineChange(index, 'task', e.target.value)}
                            placeholder="e.g., CAT 1"
                        />
                    </div>
                    <div>
                        <Label htmlFor={`date-${index}`}>Due Date</Label>
                        <Input
                            id={`date-${index}`}
                            type="date"
                            value={deadline.date}
                            onChange={(e) => handleDeadlineChange(index, 'date', e.target.value)}
                        />
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveDeadline(index)}
                    disabled={deadlines.length === 1}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={handleAddDeadline} className="mt-2">
                <PlusCircle className="mr-2 h-4 w-4" /> Add Deadline
              </Button>
            </CardContent>
          </Card>

          <Button
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full"
            size="lg"
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <CalendarCheck className="mr-2 h-4 w-4" />
            )}
            Generate My Study Plan
          </Button>
        </div>

        {/* Output Column */}
        <Card className="lg:min-h-[1050px]">
          <CardHeader>
            <CardTitle>3. Your Personalized Plan</CardTitle>
            <CardDescription>
              Your generated study companion materials will appear here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4 p-4 min-h-[500px]">
                <Skeleton className="h-8 w-1/4" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-40 w-full" />
              </div>
            ) : output ? (
              <div className="h-[950px] overflow-y-auto pr-2">
              <Tabs defaultValue="plan" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="plan">Plan</TabsTrigger>
                  <TabsTrigger value="notes">Notes</TabsTrigger>
                  <TabsTrigger value="questions">Questions</TabsTrigger>
                  <TabsTrigger value="tracker">Tracker</TabsTrigger>
                </TabsList>
                <TabsContent value="plan" className="mt-4">
                  <Card>
                    <CardHeader>
                        <CardTitle className='flex items-center gap-2'><CalendarCheck className="h-5 w-5 text-primary" /> Study Plan</CardTitle>
                        <CardDescription>Priorities: {output.studyPlan.priorities.join(', ')}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Accordion type="single" collapsible className="w-full">
                        {output.studyPlan.schedule.map((day, i) => (
                          <AccordionItem value={`day-${i}`} key={i}>
                            <AccordionTrigger>{day.day}</AccordionTrigger>
                            <AccordionContent>
                              <ul className="list-disc list-inside space-y-1">
                                {day.activities.map((act, j) => <li key={j}>{act}</li>)}
                              </ul>
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="notes" className="mt-4">
                  <Card>
                    <CardHeader>
                        <CardTitle className='flex items-center gap-2'><BookCopy className="h-5 w-5 text-primary" /> Revision Notes</CardTitle>
                    </CardHeader>
                     <CardContent>
                        <Accordion type="single" collapsible className="w-full">
                            {output.revisionNotes.map((note, i) => (
                            <AccordionItem value={`note-${i}`} key={i}>
                                <AccordionTrigger>{note.topic}</AccordionTrigger>
                                <AccordionContent className='whitespace-pre-wrap'>{note.summary}</AccordionContent>
                            </AccordionItem>
                            ))}
                        </Accordion>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="questions" className="mt-4">
                  <Card>
                    <CardHeader>
                        <CardTitle className='flex items-center gap-2'><Lightbulb className="h-5 w-5 text-primary" /> Practice Questions</CardTitle>
                    </CardHeader>
                     <CardContent>
                        <Accordion type="single" collapsible className="w-full">
                            {output.practiceQuestions.map((item, i) => (
                            <AccordionItem value={`item-${i}`} key={i}>
                                <AccordionTrigger>{item.topic}</AccordionTrigger>
                                <AccordionContent className="space-y-4">
                                  {item.questions.map((q, j) => (
                                    <div key={j} className="text-sm">
                                      <p><strong>Q:</strong> {q.question}</p>
                                      <p><strong>A:</strong> {q.answer}</p>
                                      {q.explanation && <p className='text-muted-foreground'><em>{q.explanation}</em></p>}
                                    </div>
                                  ))}
                                  {item.commonMistakes && <p><strong>Common Mistakes:</strong> {item.commonMistakes}</p>}
                                </AccordionContent>
                            </AccordionItem>
                            ))}
                        </Accordion>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="tracker" className="mt-4">
                  <Card>
                    <CardHeader>
                        <CardTitle className='flex items-center gap-2'><Target className="h-5 w-5 text-primary" /> Progress &amp; Tips</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                          <h4 className='font-semibold'>Next Focus Areas</h4>
                          <ul className="list-disc list-inside text-muted-foreground">
                              {output.progressTracker.nextFocusAreas.map((area, i) => <li key={i}>{area}</li>)}
                          </ul>
                      </div>
                       <div>
                          <h4 className='font-semibold'>General Study Tips</h4>
                          <ul className="list-disc list-inside text-muted-foreground">
                              {output.studyTips.map((tip, i) => <li key={i}>{tip}</li>)}
                          </ul>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
              <div className="mt-6">
                <ExportControls title="AI Study Plan" content={formatContentForExport(output)} fileName="study_plan" />
              </div>
              </div>
            ) : (
              <div className="text-center text-muted-foreground min-h-[500px] flex flex-col items-center justify-center border rounded-md">
                <ClipboardList className="h-12 w-12 mb-4" />
                <p>Your personalized plan will appear here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
