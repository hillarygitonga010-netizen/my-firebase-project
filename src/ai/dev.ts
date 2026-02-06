'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/predict-exam-questions-from-pdf.ts';
import '@/ai/flows/generate-lab-report.ts';
import '@/ai/flows/solve-chemistry-biology-problems.ts';
import '@/ai/flows/humanize-generated-text.ts';
import '@/ai/flows/solve-exam-questions.ts';
import '@/ai/flows/generate-study-plan.ts';
import '@/ai/flows/academic-tutor.ts';
import '@/ai/flows/extract-content-from-url.ts';
