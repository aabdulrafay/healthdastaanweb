import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email, phone number, or CNIC")
    .refine((val) => {
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      const isPhone = /^\+?[0-9\-\s()]{7,20}$/.test(val);
      const isCnic = /^\d{5}-?\d{7}-?\d{1}$/.test(val);
      return isEmail || isPhone || isCnic;
    }, "Enter a valid email, phone (+923001234567), or CNIC (35202-1234567-1)"),
  password: z.string().min(8, "Password must be at least 8 characters long"),
});

export type LoginFormData = z.infer<typeof loginSchema>;
