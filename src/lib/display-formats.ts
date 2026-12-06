const pakistanTimeZone = "Asia/Karachi";

export function formatDate(value: string, locale: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return "—";
  const parts = new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: /^\d{4}-\d{2}-\d{2}$/.test(value) ? "UTC" : pakistanTimeZone,
    numberingSystem: "latn",
  }).formatToParts(date);
  return ["day", "month", "year"]
    .map((type) => parts.find((part) => part.type === type)?.value ?? "")
    .join(" ");
}

export function formatPakistanTime(date: Date, locale: string): string {
  return (
    new Intl.DateTimeFormat(locale, {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: pakistanTimeZone,
      numberingSystem: "latn",
    }).format(date) + " PKT"
  );
}

export function formatPakistanPhone(value: string): string {
  const mobile = /^(?:0|\+?92)(3\d{2})(\d{7})$/.exec(value.replace(/[ ().-]/g, ""));
  return mobile ? `+92 ${mobile[1]} ${mobile[2]}` : value;
}

export function maskContactNumber(value: string): string {
  if (value.includes("@")) return value;
  if (/[*•x]/i.test(value)) return value;
  const digits = value.replace(/\D/g, "");
  if (/^\d{5}-?\d{7}-?\d$/.test(value) && !value.startsWith("+")) {
    return "XXXXX-XXXXXXX-" + digits.slice(-1);
  }
  if (digits.length < 8 || !/^[+\d ().-]+$/.test(value)) return value;
  const mobile = /^\+92 (3)\d{2} \d{7}$/.exec(formatPakistanPhone(value));
  return (mobile ? "+92 3XX XXXXX" : "••••••") + digits.slice(-2);
}
