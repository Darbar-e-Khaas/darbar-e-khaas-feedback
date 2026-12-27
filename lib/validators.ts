import { z } from "zod";

export const feedbackSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email").max(150),
  phone: z.string().trim().max(30).optional().default(""),
  category: z.string().trim().min(2).max(80).optional().default("General"),
  subject: z.string().trim().min(3, "Please enter a subject").max(160),
  message: z
    .string()
    .trim()
    .min(10, "Please share at least a few sentences")
    .max(4000),
  rating: z.number().int().min(1).max(5).nullable().optional().default(null),
  attachments: z
    .array(
      z.object({
        url: z.string().url(),
        publicId: z.string().min(1),
        resourceType: z.string().min(1),
        name: z.string().max(200).optional().default(""),
        bytes: z.number().nonnegative().optional().default(0),
      })
    )
    .max(6)
    .optional()
    .default([]),
});

export type FeedbackInput = z.infer<typeof feedbackSchema>;
