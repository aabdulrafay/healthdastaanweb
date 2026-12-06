import { z } from "zod";
export const otpCode = z.string().regex(/^[0-9]{6}$/, "Enter the six-digit code");
export const strongPassword = z
  .string()
  .min(8)
  .regex(/[A-Z]/)
  .regex(/[a-z]/)
  .regex(/[0-9]/)
  .regex(/[@$!%*?&#^()_+\-=\[\]{}|;:,.<>]/, "Include a supported symbol");
export const loginIdentifier = z
  .string()
  .trim()
  .transform((value) => {
    if (value.includes("@")) return value.toLowerCase();
    if (/^[0-9]{5}-?[0-9]{7}-?[0-9]$/.test(value)) return value.replaceAll("-", "");
    const normalized = value.replace(/[\s().-]/g, "");
    const pk = /^(?:0|\+?92)(3[0-9]{9})$/.exec(normalized);
    return pk
      ? "+92" + pk[1]
      : normalized.startsWith("+")
        ? normalized
        : "+" + normalized;
  })
  .refine(
    (value) =>
      z.string().email().safeParse(value).success ||
      /^[0-9]{13}$/.test(value) ||
      /^\+[1-9][0-9]{7,14}$/.test(value),
    "Enter a valid email, phone or CNIC"
  );

export const mobilePhone = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s().-]/g, ""))
  .refine(
    (value) =>
      /^(?:0|\+?92)3[0-9]{9}$/.test(value) || /^\+(?!92)[1-9][0-9]{7,14}$/.test(value),
    "Enter a valid mobile number"
  )
  .transform((value) => (/^(?:0|\+?92)3/.test(value) ? "+92" + value.slice(-10) : value));
export const optionalMobilePhone = z.union([z.literal(""), mobilePhone]).optional();
