import { APPLICATION_SCREENS, applicationFormFromAnswers, screenIsVisible } from '@/lib/applicationForm';

import * as v5 from '@/lib/applicationFormV5';
import * as v6 from '@/lib/applicationFormV6';
import * as v7 from '@/lib/applicationFormV7';

export const APPLICATION_FORM_VERSION = 8;

export const LEGACY_APPLICATION_QUESTIONS = [
  { key: 'full_name', number: 1, label: "What's your full name?", fields: ['athlete_name', 'first_name', 'last_name'] },
  { key: 'age', number: 2, label: 'How old are you?', fields: ['age'] },
  { key: 'city_state', number: 3, label: 'Where are you from?', fields: ['city'] },
  { key: 'contact', number: 4, label: 'Where can we reach you?', fields: ['email', 'phone', 'athlete_email', 'athlete_phone'] },
  { key: 'device_access', number: 5, label: 'What device do you usually use to review film?', fields: ['device_access'] },
  { key: 'game', number: 6, label: 'Tell us about your game', fields: ['position', 'years_playing', 'years_playing_answer'] },
  { key: 'current_team_school', number: 7, label: 'Current team or school?', fields: ['current_team', 'current_team_school'] },
  { key: 'biggest_weakness', number: 8, label: "What's your biggest weakness as a player right now?", fields: ['biggest_weakness'] },
  { key: 'social_link', number: 9, label: "What's your @ on Instagram or Twitter (X)?", fields: ['social_link'] },
  { key: 'goal', number: 10, label: "What's the highest you see this going for you and what makes you believe it?", fields: ['goal'] },
  { key: 'time_commitment', number: 11, label: 'How much time can you realistically commit per day?', fields: ['time_commitment'] },
  { key: 'guardian', number: 12, label: "Who's the parent or supporter we're looping in?", fields: ['parent_name', 'guardian_name', 'parent_phone', 'guardian_phone', 'parent_email', 'guardian_email'] },
  { key: 'guardian_aware', number: 13, label: "Have you told them you're applying?", fields: ['parent_aware', 'guardian_aware'] },
  { key: 'heard_about', number: 14, label: 'How did you hear about this?', fields: ['heard_about'] },
] as const;

export type ApplicationQuestion = { key: string; number: number; label: string; fields: readonly string[] };
export const APPLICATION_QUESTIONS: ApplicationQuestion[] = APPLICATION_SCREENS.map((question, index) => ({
  key: question.key, number: index + 1, label: question.question, fields: question.fields,
}));
export type ApplicationQuestionKey = string;
export const APPLICATION_QUESTION_COUNT = APPLICATION_QUESTIONS.length;

export type ApplicationVersion = 4 | 5 | 6 | 7 | 8;

/** Cached v4 clients omit this field. Never stamp their old ordering as v5. */
export function applicationFormVersion(value: unknown): ApplicationVersion | null {
  if (value === undefined || value === 4) return 4;
  return value === 5 || value === 6 || value === 7 || value === 8 ? value : null;
}

/** Once a draft exists, its question set cannot be changed by another client. */
export function applicationVersionMatches(stored: unknown, requested: ApplicationVersion): boolean {
  const version = Number(stored);
  return version >= 5 ? version === requested : requested === 4;
}

/** Existing browser drafts and submitted resumes keep their original experience. */
export function applicationExperienceVersion(draft: { version?: unknown } | null, submitted: { version?: unknown } | null): ApplicationVersion {
  const saved = submitted ?? draft;
  if (!saved) return APPLICATION_FORM_VERSION;
  const version = Number(saved.version);
  return version >= 8 ? 8 : version === 7 ? 7 : version === 6 ? 6 : version === 5 ? 5 : 4;
}

export function applicationQuestions(version: ApplicationVersion, answers: Record<string, unknown> = {}): ApplicationQuestion[] {
  if (version === 4) return [...LEGACY_APPLICATION_QUESTIONS];
  const definition = version === 5 ? v5 : version === 6 ? v6 : version === 7 ? v7 : { APPLICATION_SCREENS, applicationFormFromAnswers, screenIsVisible };
  const form = definition.applicationFormFromAnswers(answers);
  const questions = definition.APPLICATION_SCREENS.map(q => ({ key: q.key, label: q.question, fields: q.fields }));
  return questions.filter(q => definition.screenIsVisible(q.key, form))
    .map((q, index) => ({ ...q, number: index + 1 }));
}

export function applicationQuestion(key: unknown, version: ApplicationVersion = APPLICATION_FORM_VERSION, answers: Record<string, unknown> = {}) {
  return applicationQuestions(version, answers).find(question => question.key === key) ?? null;
}
