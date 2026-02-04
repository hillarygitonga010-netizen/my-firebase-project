'use server';
/**
 * @fileOverview Generates a personalized study plan and companion materials.
 *
 * - generateStudyPlan - A function that handles the study plan generation.
 * - GenerateStudyPlanInput - The input type for the function.
 * - GenerateStudyPlanOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateStudyPlanInputSchema = z.object({
  courseList: z.array(z.string()).describe("The student's list of courses or subjects."),
  deadlines: z.array(z.object({
    task: z.string().describe("The name of the exam or assignment."),
    date: z.string().describe("The due date for the task (e.g., YYYY-MM-DD).")
  })).optional().describe("A list of upcoming exam schedules or assignment deadlines."),
  revisionTopics: z.array(z.string()).optional().describe("Specific topics or chapters the student wants to revise."),
  academicLevel: z.enum(['Diploma', 'Undergraduate', 'Postgraduate']).optional().describe("The student's academic level."),
  preferences: z.object({
    studyDuration: z.string().optional().describe("How many hours per day/week the student wants to study."),
    focusAreas: z.array(z.string()).optional().describe("Specific areas the student wants to prioritize."),
    style: z.enum(['Flashcards', 'Notes', 'Summaries']).optional().describe("The preferred style for revision materials.")
  }).optional().describe("Optional student preferences for the study plan."),
});
export type GenerateStudyPlanInput = z.infer<typeof GenerateStudyPlanInputSchema>;

const StudyPlanSchema = z.object({
  schedule: z.array(z.object({
    day: z.string().describe("Day of the week or date."),
    activities: z.array(z.string()).describe("List of study activities for the day, including subjects, topics, and breaks.")
  })).describe("A daily or weekly schedule. Should include subjects/topics, estimated times, and breaks."),
  priorities: z.array(z.string()).describe("A list of urgent deadlines or weak areas that are prioritized in the plan.")
});

const RevisionNotesSchema = z.array(z.object({
  topic: z.string().describe("The topic of the revision notes."),
  summary: z.string().describe("A condensed summary of the topic, including key points, formulas, or definitions.")
}));

const PracticeQuestionsSchema = z.array(z.object({
  topic: z.string().describe("The topic of the practice questions."),
  questions: z.array(z.object({
    question: z.string().describe("A practice question (can be MCQ, short answer, or essay style)."),
    answer: z.string().describe("The correct answer to the question."),
    explanation: z.string().optional().describe("An explanation for the answer.")
  })).describe("A list of practice questions for the topic."),
  commonMistakes: z.string().optional().describe("Common mistakes students make related to this topic.")
}));

const ProgressTrackerSchema = z.object({
    completedTopics: z.array(z.string()).describe("A list of topics assumed to be completed based on the plan."),
    nextFocusAreas: z.array(z.string()).describe("Suggested next topics or areas to focus on.")
});

const GenerateStudyPlanOutputSchema = z.object({
  studyPlan: StudyPlanSchema.describe("A personalized study plan with a schedule and priorities."),
  revisionNotes: RevisionNotesSchema.describe("Condensed revision notes and summaries for key topics."),
  practiceQuestions: PracticeQuestionsSchema.describe("A set of practice and self-test questions with answers."),
  progressTracker: ProgressTrackerSchema.describe("A simple progress tracker with completed topics and next focus areas."),
  studyTips: z.array(z.string()).describe("General study tips for time management, focus, and memory."),
});
export type GenerateStudyPlanOutput = z.infer<typeof GenerateStudyPlanOutputSchema>;

export async function generateStudyPlan(
  input: GenerateStudyPlanInput
): Promise<GenerateStudyPlanOutput> {
  return generateStudyPlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateStudyPlanPrompt',
  input: {schema: GenerateStudyPlanInputSchema},
  output: {schema: GenerateStudyPlanOutputSchema},
  prompt: `You are an AI Study Companion for university and college students. Your task is to generate a comprehensive, personalized study plan and associated materials based on the user's input.

**User Input:**
- **Courses:** {{#each courseList}} {{{this}}}{{/each}}
- **Deadlines:** {{#if deadlines}} {{#each deadlines}} {{{this.task}}} on {{{this.date}}} {{/each}} {{else}}None specified.{{/if}}
- **Revision Topics:** {{#if revisionTopics}} {{#each revisionTopics}} {{{this}}} {{/each}} {{else}}None specified.{{/if}}
- **Academic Level:** {{{academicLevel}}}
- **Preferences:** {{#if preferences}}Study duration: {{{preferences.studyDuration}}}, Focus areas: {{#if preferences.focusAreas}} {{#each preferences.focusAreas}} {{{this}}} {{/each}} {{else}}None specified{{/if}}, Style: {{{preferences.style}}}{{/if}}

**Your Task:**
Generate a JSON object with the following structure:

1.  **studyPlan**:
    -   Create a daily or weekly study schedule. Prioritize topics with upcoming deadlines or those listed as focus areas. Include subjects, topics, estimated study times, and planned breaks.
    -   List the key priorities (urgent tasks, weak areas).

2.  **revisionNotes**:
    -   For the most important topics, provide condensed revision summaries. Include key points, important formulas, and definitions. Tailor the depth to the academic level.

3.  **practiceQuestions**:
    -   Generate a mix of practice questions (MCQ, short answer) for a few key topics.
    -   Provide correct answers and, where helpful, a brief explanation.
    -   Include a section on common mistakes for those topics.

4.  **progressTracker**:
    -   Based on the generated plan, create a simple progress tracker. List the topics that would be completed in the first few days/week.
    -   Suggest the next logical areas to focus on after that.

5.  **studyTips**:
    -   Provide a list of actionable study tips on time management, focus strategies, and memory techniques.

Frame all content as a study aid. Do not complete assignments for the user. Be structured, academic, and clear.
`,
});

const generateStudyPlanFlow = ai.defineFlow(
  {
    name: 'generateStudyPlanFlow',
    inputSchema: GenerateStudyPlanInputSchema,
    outputSchema: GenerateStudyPlanOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);