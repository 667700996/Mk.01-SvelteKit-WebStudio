export const topics = [
  "A question about the code",
  "A bug or an accessibility problem",
  "Work or collaboration",
  "Something else",
] as const;

export type ContactField = "name" | "email" | "topic" | "message";
export type ContactValues = Record<ContactField, string>;
export type ContactErrors = Partial<Record<ContactField, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const MESSAGE_MIN = 20;
export const MESSAGE_MAX = 4000;

export function readValues(data: FormData): ContactValues {
  const get = (key: ContactField) => String(data.get(key) ?? "").trim();
  return {
    name: get("name"),
    email: get("email"),
    topic: get("topic"),
    message: get("message"),
  };
}

/** Shared by the server action; every message is written for a human. */
export function validate(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};

  if (!values.name) errors.name = "Add your name.";
  else if (values.name.length > 120) errors.name = "Keep the name under 120 characters.";

  if (!values.email) errors.email = "Add an email address to reply to.";
  else if (!EMAIL.test(values.email))
    errors.email = "That email doesn’t look complete — check for typos.";

  if (!topics.includes(values.topic as (typeof topics)[number]))
    errors.topic = "Choose the closest topic.";

  if (values.message.length < MESSAGE_MIN)
    errors.message = `A sentence or two helps — at least ${MESSAGE_MIN} characters.`;
  else if (values.message.length > MESSAGE_MAX)
    errors.message = `Keep the message under ${MESSAGE_MAX} characters.`;

  return errors;
}

export function composeMailto(to: string, values: ContactValues) {
  const subject = `${values.topic} — ${values.name}`;
  const body = [
    "Hi Hwan,",
    "",
    values.message,
    "",
    "—",
    `Name: ${values.name}`,
    `Email: ${values.email}`,
    `Topic: ${values.topic}`,
  ].join("\n");

  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
