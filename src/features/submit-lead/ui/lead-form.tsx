"use client";

import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import type { Configuration } from "@/entities/configuration";
import type {
  ContactPreference,
  LeadContact,
} from "@/entities/lead";
import { readAnonymousSessionId } from "@/shared/lib/session";

import { submitLead } from "../api/submit-lead";
import type { LeadRequest } from "../model/lead-request";

interface LeadFormProps {
  configuration: Configuration;
  estimateId: string;
  onEvent?: (event: LeadFormEvent) => void;
}

export interface LeadFormEvent {
  name:
    | "lead_form_started"
    | "lead_submit_attempted"
    | "lead_submit_succeeded"
    | "lead_submit_failed";
  properties: Record<string, string | number | boolean>;
}

type FieldErrors = Record<string, string[]>;
type FormStatus =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "error"; message: string; retryable: boolean }
  | { kind: "success"; estimateId: string };

const fieldClassName =
  "mt-1.5 min-h-11 w-full border-b border-text/28 bg-transparent px-0 py-2 text-base text-text outline-none transition-[border-color] duration-200 placeholder:text-text/44 focus-visible:border-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-text";

function readAttribution() {
  const params = new URLSearchParams(window.location.search);
  const value = (key: string) => params.get(key) || undefined;

  return {
    landingSource: "atrium-01",
    referrer: document.referrer || undefined,
    utmCampaign: value("utm_campaign"),
    utmContent: value("utm_content"),
    utmMedium: value("utm_medium"),
    utmSource: value("utm_source"),
    utmTerm: value("utm_term"),
  };
}

function readExperienceContext() {
  const mode =
    document
      .querySelector<HTMLElement>("[data-testid='experience-layer']")
      ?.dataset.experienceMode ?? "checking";
  const qualityTier =
    mode === "fallback" || mode === "low" || mode === "high"
      ? mode
      : "checking";

  return {
    anonymousSessionId: readAnonymousSessionId(),
    fallback: qualityTier === "fallback",
    qualityTier,
  } as const;
}

function focusFirstError(form: HTMLFormElement, errors: FieldErrors) {
  const firstField = Object.keys(errors)[0];
  const control = firstField
    ? form.elements.namedItem(firstField)
    : null;

  if (control instanceof HTMLElement) {
    control.focus();
  }
}

function getContact(formData: FormData) {
  return {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    contactPreference: String(
      formData.get("contactPreference") ?? "email",
    ),
    comment: String(formData.get("comment") ?? ""),
    consent: formData.get("consent") === "on",
    consentedAt: new Date().toISOString(),
  };
}

function validateContact(
  input: ReturnType<typeof getContact>,
):
  | { contact: LeadContact; errors: null }
  | { contact: null; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const phone = input.phone.trim();
  const comment = input.comment.trim();
  const contactPreference: ContactPreference =
    input.contactPreference === "phone" ? "phone" : "email";

  if (name.length < 2) {
    errors.name = ["Укажите имя — минимум 2 символа."];
  } else if (name.length > 120) {
    errors.name = ["Сократите имя до 120 символов."];
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = ["Укажите корректный email."];
  }

  if (phone.length > 40) {
    errors.phone = ["Сократите телефон до 40 символов."];
  } else if (contactPreference === "phone" && !phone) {
    errors.phone = ["Укажите телефон для связи."];
  }

  if (comment.length > 1_000) {
    errors.comment = ["Сократите комментарий до 1000 символов."];
  }

  if (!input.consent) {
    errors.consent = [
      "Подтвердите согласие на обработку данных.",
    ];
  }

  if (Object.keys(errors).length > 0) {
    return { contact: null, errors };
  }

  return {
    contact: {
      comment: comment || undefined,
      consent: true,
      consentedAt: input.consentedAt,
      contactPreference,
      email,
      name,
      phone: phone || undefined,
    },
    errors: null,
  };
}

function FieldError({
  errors,
  name,
}: {
  errors: FieldErrors;
  name: string;
}) {
  const message = errors[name]?.[0];

  return message ? (
    <p className="mt-2 text-sm text-[#f09382]" id={`${name}-error`}>
      {message}
    </p>
  ) : null;
}

export function LeadForm({
  configuration,
  estimateId,
  onEvent,
}: LeadFormProps) {
  const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";
  const formRef = useRef<HTMLFormElement>(null);
  const pendingRequest = useRef<LeadRequest | null>(null);
  const started = useRef(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<FormStatus>({ kind: "idle" });

  useEffect(() => {
    pendingRequest.current = null;
  }, [
    configuration.facade,
    configuration.glazing,
    configuration.package,
    estimateId,
  ]);

  const handleStart = () => {
    if (started.current) {
      return;
    }

    started.current = true;
    onEvent?.({
      name: "lead_form_started",
      properties: { estimateId },
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const validation = validateContact(getContact(formData));

    if (validation.errors) {
      const nextErrors = validation.errors;
      setErrors(nextErrors);
      setStatus({ kind: "idle" });
      requestAnimationFrame(() => focusFirstError(form, nextErrors));
      return;
    }

    let request = pendingRequest.current;

    if (!request) {
      request = {
        attribution: readAttribution(),
        clientEstimateId: estimateId,
        configuration,
        contact: validation.contact,
        context: readExperienceContext(),
        idempotencyKey: crypto.randomUUID(),
        website: String(formData.get("website") ?? ""),
      };
      pendingRequest.current = request;
    }

    setErrors({});
    setStatus({ kind: "submitting" });
    onEvent?.({
      name: "lead_submit_attempted",
      properties: { estimateId },
    });

    let response: Awaited<ReturnType<typeof submitLead>>;

    try {
      response = await submitLead(request);
    } catch {
      response = {
        code: "crm_unavailable",
        message:
          "Соединение прервалось. Данные остались в форме — попробуйте ещё раз.",
        ok: false,
        retryable: true,
      };
    }

    if (response.ok) {
      setStatus({
        kind: "success",
        estimateId: response.estimateId,
      });
      onEvent?.({
        name: "lead_submit_succeeded",
        properties: { estimateId: response.estimateId },
      });
      return;
    }

    if (response.fieldErrors) {
      setErrors(response.fieldErrors);
      requestAnimationFrame(() =>
        focusFirstError(form, response.fieldErrors ?? {}),
      );
    }

    if (response.code === "idempotency_conflict") {
      pendingRequest.current = null;
    }

    setStatus({
      kind: "error",
      message: response.message,
      retryable: response.retryable,
    });
    onEvent?.({
      name: "lead_submit_failed",
      properties: { code: response.code, estimateId },
    });
  };

  if (status.kind === "success") {
    return (
      <div
        className="border-t border-text/18 pt-6"
        role="status"
        tabIndex={-1}
      >
        <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-text/55">
          Заявка принята
        </p>
        <h3 className="mt-4 max-w-xl text-3xl font-light tracking-[-0.04em] sm:text-4xl">
          Менеджер свяжется с вами в течение рабочего дня.
        </h3>
        <p className="mt-4 text-text/62">
          Конфигурация: {status.estimateId}. На встрече уточним участок,
          сроки и состав проекта.
        </p>
      </div>
    );
  }

  return (
    <form
      aria-label="Заявка на архитектурный проект"
      className="grid gap-5"
      noValidate
      onChange={() => {
        pendingRequest.current = null;
      }}
      onFocus={handleStart}
      onSubmit={handleSubmit}
      ref={formRef}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm text-text/70">
          Имя
          <input
            aria-describedby={errors.name ? "name-error" : undefined}
            aria-invalid={Boolean(errors.name)}
            autoComplete="name"
            className={fieldClassName}
            name="name"
            placeholder="Как к вам обращаться…"
            required
          />
          <FieldError errors={errors} name="name" />
        </label>
        <label className="block text-sm text-text/70">
          Email
          <input
            aria-describedby={errors.email ? "email-error" : undefined}
            aria-invalid={Boolean(errors.email)}
            autoComplete="email"
            className={fieldClassName}
            inputMode="email"
            name="email"
            placeholder="name@example.com"
            required
            spellCheck={false}
            type="email"
          />
          <FieldError errors={errors} name="email" />
        </label>
        <label className="block text-sm text-text/70">
          Телефон, если удобнее звонок
          <input
            aria-describedby={errors.phone ? "phone-error" : undefined}
            aria-invalid={Boolean(errors.phone)}
            autoComplete="tel"
            className={fieldClassName}
            inputMode="tel"
            name="phone"
            placeholder="+7 999 000-00-00"
            type="tel"
          />
          <FieldError errors={errors} name="phone" />
        </label>
        <fieldset>
          <legend className="text-sm text-text/70">
            Предпочтительный способ связи
          </legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              ["email", "Email"],
              ["phone", "Телефон"],
            ].map(([value, label]) => (
              <label
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-full border border-text/24 px-4 text-text/78 transition-[border-color,color,background-color] duration-200 has-checked:border-text has-checked:bg-text/8 has-checked:text-text"
                key={value}
              >
                <input
                  defaultChecked={value === "email"}
                  name="contactPreference"
                  type="radio"
                  value={value}
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <label className="block text-sm text-text/70">
        Комментарий
        <textarea
          className={`${fieldClassName} min-h-20 resize-y`}
          autoComplete="off"
          maxLength={1_000}
          name="comment"
          placeholder="Расскажите об участке, сроках или задачах проекта…"
        />
      </label>

      <div
        aria-hidden="true"
        className="absolute -left-[10000px] h-px w-px overflow-hidden"
      >
        <label>
          Сайт
          <input
            autoComplete="off"
            name="website"
            tabIndex={-1}
          />
        </label>
      </div>

      <label className="grid cursor-pointer grid-cols-[1.25rem_minmax(0,1fr)] items-start gap-3 text-sm leading-5 text-text/70">
        <input
          aria-describedby={
            errors.consent ? "consent-error" : undefined
          }
          aria-invalid={Boolean(errors.consent)}
          className="m-0 size-5 accent-text"
          name="consent"
          required
          type="checkbox"
        />
        <span>
          Согласен на обработку контактных данных для обсуждения проекта.
          Данные не передаются в аналитику.
          <FieldError errors={errors} name="consent" />
        </span>
      </label>

      {status.kind === "error" ? (
        <p
          className="max-w-2xl border-l-2 border-[#f09382] pl-4 text-sm leading-6 text-text/72"
          role="alert"
        >
          {status.message}
          {status.retryable ? " Введённые данные сохранены." : ""}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-4">
        <button
          className="min-h-11 rounded-full border border-text bg-text px-6 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-ink transition-[background-color,color,border-color] duration-200 hover:bg-transparent hover:text-text disabled:cursor-wait disabled:opacity-60"
          disabled={status.kind === "submitting"}
          type="submit"
        >
          {status.kind === "submitting"
            ? "Отправляем…"
            : status.kind === "error"
              ? "Повторить отправку"
              : "Отправить проект"}
        </button>
        <p aria-live="polite" className="text-sm text-text/50">
          {status.kind === "submitting"
            ? "Передаём конфигурацию менеджеру."
            : `К заявке прикрепится расчёт ${estimateId}.`}
        </p>
      </div>
      {demoMode ? (
        <p className="max-w-2xl text-xs leading-5 text-text/42">
          Демо-режим портфолио: форма проверяет весь сценарий, но не
          отправляет контактные данные во внешнюю CRM.
        </p>
      ) : null}
    </form>
  );
}
