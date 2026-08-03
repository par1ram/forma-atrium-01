import type { LeadValidationCopy } from "@/shared/config/i18n";

interface LeadIssue {
  message: string;
  path: PropertyKey[];
}

export function localizeLeadIssues(
  issues: LeadIssue[],
  validation: LeadValidationCopy,
) {
  const messageByCode: Record<string, string> = {
    comment_too_long: validation.commentTooLong,
    consent_required: validation.consentRequired,
    email_invalid: validation.emailInvalid,
    name_too_long: validation.nameTooLong,
    name_too_short: validation.nameTooShort,
    phone_required: validation.phoneRequired,
    phone_too_long: validation.phoneTooLong,
  };
  const fieldErrors: Record<string, string[]> = {};

  for (const issue of issues) {
    const path = issue.path
      .filter((part) => typeof part === "string")
      .join(".");
    const field = path.startsWith("contact.")
      ? path.slice("contact.".length)
      : path;
    const message = messageByCode[issue.message] ?? validation.invalidField;

    fieldErrors[field] = [...(fieldErrors[field] ?? []), message];
  }

  return fieldErrors;
}
