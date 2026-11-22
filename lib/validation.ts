export const CV_MAX_BYTES = 5 * 1024 * 1024;
export const JD_MIN_CHARS = 200;
export const PASSWORD_MIN = 8;

const CV_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};

export function validateCv(file: File | null): string | null {
  if (!file) return "Add your CV so we know who's starring.";
  const ext = file.name.split(".").pop()?.toLowerCase();
  const okType = CV_TYPES[file.type] || ext === "pdf" || ext === "docx";
  if (!okType) return "That file type won't work. Upload a PDF or DOCX.";
  if (file.size > CV_MAX_BYTES) return `That file is ${formatBytes(file.size)}. The limit is 5 MB. Try a lighter PDF.`;
  if (file.size === 0) return "That file looks empty. Try exporting it again.";
  return null;
}

export function validateJd(text: string): string | null {
  const len = text.trim().length;
  if (len === 0) return "Paste the job description so we can prep for this exact role.";
  if (len < JD_MIN_CHARS) return `A bit short. Paste the full job description (${JD_MIN_CHARS - len} more characters needed).`;
  return null;
}

/** Accepts "acme.com" or "https://acme.com/about". Returns a normalised https URL, or null. */
export function normaliseUrl(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    if (!["http:", "https:"].includes(url.protocol)) return null;
    if (!/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(url.hostname)) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function validateUrl(input: string): string | null {
  if (!input.trim()) return "Add the company website, like paisalabs.in.";
  return normaliseUrl(input) ? null : "That doesn't look like a website. Try something like paisalabs.in.";
}

export function validateEmail(email: string): string | null {
  const v = email.trim();
  if (!v) return "Enter your email.";
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? null : "That email looks off. Check for typos.";
}

export function validateName(name: string): string | null {
  const v = name.trim();
  if (!v) return "What should Naisha call you?";
  if (v.length < 2) return "Add your full name.";
  if (v.length > 80) return "That's a long name. Keep it under 80 characters.";
  return null;
}

export function validatePassword(pw: string): string | null {
  if (!pw) return "Choose a password.";
  if (pw.length < PASSWORD_MIN) return `Use at least ${PASSWORD_MIN} characters.`;
  return null;
}

/** 0–4 strength score for the strength bar. */
export function passwordStrength(pw: string): { score: number; label: string } {
  let score = 0;
  if (pw.length >= PASSWORD_MIN) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  if (pw.length < PASSWORD_MIN) score = Math.min(score, 1);
  const label = ["Too short", "Weak", "Okay", "Strong", "Blockbuster"][score];
  return { score, label };
}

/** Optional Indian mobile: 10 digits starting 6–9 (spaces/dashes allowed). */
export function validatePhone(phone: string): string | null {
  const digits = phone.replace(/[\s-]/g, "");
  if (!digits) return null;
  return /^[6-9]\d{9}$/.test(digits) ? null : "Enter a 10-digit Indian mobile number, or leave it blank.";
}

export function cleanPhone(phone: string): string | null {
  const digits = phone.replace(/[\s-]/g, "");
  return digits ? `+91${digits}` : null;
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Only allow internal redirects (prevents open-redirects via ?next=). */
export function safeNext(next: string | null | undefined): string | null {
  if (!next) return null;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return null;
  return next;
}
