import {
  APPLICATION_SCREENS, applicationFieldError, applicationScreenError,
  screenIsVisible, visibleSubFields, type ApplicationField, type ApplicationFormData,
} from '@/lib/applicationForm';

// Planning estimates, not measured completion times. v8 has no review page;
// the last answer goes straight to choosing a call slot.
const FIELD_SECONDS: Partial<Record<ApplicationField, number>> = {
  full_name: 10, email: 12, phone: 10, social_link: 8, goal: 6,
};
const DEFAULT_SECONDS = 5;
// Pressing "Book my call" on the final screen.
const FINISH_SECONDS = 4;
export const APPLICATION_TOTAL_SECONDS = 60;

export function applicationTimeEstimate(form: ApplicationFormData) {
  let remaining = FINISH_SECONDS;
  for (const question of APPLICATION_SCREENS) {
    if (!screenIsVisible(question.key, form)) continue;
    if (question.type === 'group') {
      for (const sub of visibleSubFields(question, form)) {
        const complete = sub.kind === 'radio-grid'
          ? sub.options.includes(form[sub.field])
          : !applicationFieldError(sub.field, form[sub.field]);
        if (!complete) remaining += FIELD_SECONDS[sub.field] ?? DEFAULT_SECONDS;
      }
    } else if (applicationScreenError(question, form)) {
      remaining += FIELD_SECONDS[question.field] ?? DEFAULT_SECONDS;
    }
  }
  return { remainingSeconds: Math.min(remaining, APPLICATION_TOTAL_SECONDS), totalSeconds: APPLICATION_TOTAL_SECONDS };
}

export function formatApplicationTime(seconds: number) {
  const rounded = Math.ceil(seconds / 5) * 5;
  const minutes = Math.floor(rounded / 60);
  const remainder = rounded % 60;
  if (!minutes) return `${rounded} sec`;
  return `${minutes} min${remainder ? ` ${remainder} sec` : ''}`;
}
