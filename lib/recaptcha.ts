import { type RecaptchaAction } from "./recaptcha-actions";

const VERIFY_URL = "https://www.google.com/recaptcha/api/siteverify";
const DEFAULT_MIN_SCORE = 0.5;
const MAX_TOKEN_LENGTH = 8192;

export type RecaptchaVerification =
  | { ok: true }
  | { ok: false; error: string; status: number };

type SiteVerifyResponse = {
  success?: boolean;
  score?: number;
  action?: string;
  challenge_ts?: string;
  hostname?: string;
  "error-codes"?: string[];
};

export function getRecaptchaSiteKey(): string {
  return process.env.GOOGLE_RECAPTCHA_SITE_KEY?.trim() ?? "";
}

export function isRecaptchaConfigured(): boolean {
  return Boolean(
    getRecaptchaSiteKey() &&
      process.env.GOOGLE_RECAPTCHA_SECRET_KEY?.trim(),
  );
}

function getMinScore(): number {
  const raw = process.env.GOOGLE_RECAPTCHA_MIN_SCORE?.trim();
  if (!raw) return DEFAULT_MIN_SCORE;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1) {
    return DEFAULT_MIN_SCORE;
  }
  return parsed;
}

export function extractRecaptchaToken(body: unknown): string {
  if (!body || typeof body !== "object" || Array.isArray(body)) return "";
  const value = (body as Record<string, unknown>).recaptchaToken;
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  return trimmed.length <= MAX_TOKEN_LENGTH ? trimmed : "";
}

export function extractClientIp(request: Request): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || null;
}

export async function verifyRecaptchaToken({
  token,
  action,
  remoteIp,
}: {
  token: string;
  action: RecaptchaAction;
  remoteIp?: string | null;
}): Promise<RecaptchaVerification> {
  const siteKey = getRecaptchaSiteKey();
  const secretKey = process.env.GOOGLE_RECAPTCHA_SECRET_KEY?.trim();
  if (!siteKey || !secretKey) {
    return {
      ok: false,
      error: "Form protection is not configured right now. Please try again later.",
      status: 503,
    };
  }
  if (!token) {
    return {
      ok: false,
      error: "Please complete the reCAPTCHA check and try again.",
      status: 400,
    };
  }

  const form = new URLSearchParams();
  form.set("secret", secretKey);
  form.set("response", token);
  if (remoteIp) form.set("remoteip", remoteIp);

  let payload: SiteVerifyResponse;
  try {
    const response = await fetch(VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      return {
        ok: false,
        error: "We couldn't verify the reCAPTCHA check right now. Please try again.",
        status: 503,
      };
    }
    payload = (await response.json()) as SiteVerifyResponse;
  } catch {
    return {
      ok: false,
      error: "We couldn't verify the reCAPTCHA check right now. Please try again.",
      status: 503,
    };
  }

  const score = payload.score;
  const minScore = getMinScore();
  const passed =
    payload.success === true &&
    payload.action === action &&
    typeof score === "number" &&
    Number.isFinite(score) &&
    score >= minScore;

  if (!passed) {
    console.warn("reCAPTCHA verification rejected a public form submission.", {
      action,
      expectedAction: action,
      returnedAction: payload.action ?? null,
      score: typeof score === "number" ? score : null,
      minScore,
      errorCodes: payload["error-codes"] ?? [],
    });
    return {
      ok: false,
      error: "We couldn't verify that you're human. Please try again.",
      status: 400,
    };
  }

  return { ok: true };
}
