'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/predict-exam-questions-from-pdf.ts';
import '@/ai/flows/generate-lab-report.ts';
import '@/ai/flows/solve-chemistry-biology-problems.ts';
import '@/ai/flows/generate-ethical-images.ts';
import '@/ai/flows/humanize-generated-text.ts';
