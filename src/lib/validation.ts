import { z } from "zod";

export function normalizePhoneNumber(input: string): string {
  const stripped = input.replace(/[\s\-().]/g, "").trim();
  if (/^\d{10}$/.test(stripped)) {
    return `+91${stripped}`;
  }
  if (/^0\d{10}$/.test(stripped)) {
    return `+91${stripped.slice(1)}`;
  }
  if (/^91\d{10}$/.test(stripped)) {
    return `+${stripped}`;
  }
  if (/^\+\d{10,15}$/.test(stripped)) {
    return stripped;
  }
  return stripped;
}

const phoneSchema = z
  .string()
  .trim()
  .transform(normalizePhoneNumber)
  .refine((val) => /^\+\d{10,15}$/.test(val), {
    message:
      "Enter a valid 10-digit WhatsApp number or international E.164 number (e.g. +919876543210).",
  });

const optionalSafeHttpUrl = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "URL must start with http:// or https://" }
  )
  .transform((val) => (val ? val : undefined));

export const participantRegisterSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(160),
  whatsappNumber: phoneSchema,
  collegeName: z.string().trim().min(2, "College name is required").max(180),
  courseDepartment: z.string().trim().min(2, "Course / Department is required").max(120),
  semesterYear: z.string().trim().min(1, "Semester / Year is required").max(60),
  studentId: z
    .string()
    .trim()
    .max(60)
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : undefined)),
  collegeType: z.enum(["LJCCA", "EXTERNAL"]),
});

export const teamMemberSchema = z.object({
  fullName: z.string().trim().min(2, "Team member name is required").max(120),
  email: z.string().trim().toLowerCase().email("Valid email required").max(160),
  whatsappNumber: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? normalizePhoneNumber(v) : undefined))
    .refine((v) => !v || /^\+\d{10,15}$/.test(v), {
      message: "Invalid WhatsApp number for team member",
    }),
  collegeName: z.string().trim().max(180).optional(),
  courseDepartment: z.string().trim().max(120).optional(),
  semesterYear: z.string().trim().max(60).optional(),
  roleInTeam: z.string().trim().max(80).optional(),
});

export const projectSubmissionSchema = z
  .object({
    participantId: z.string().trim().min(5, "Participant ID is required"),
    projectName: z.string().trim().min(3, "Project name must be at least 3 characters").max(160),
    projectDescription: z
      .string()
      .trim()
      .min(20, "Please describe your project in at least 20 characters")
      .max(4000),
    projectCategory: z.string().trim().min(2, "Select a project category").max(120),
    technologiesUsed: z
      .array(z.string().trim().min(1).max(60))
      .min(1, "Specify at least one technology used")
      .max(20),
    isTeamProject: z.boolean().default(false),
    teamName: z.string().trim().max(120).optional(),
    teamLeader: z.string().trim().max(120).optional(),
    teamMembers: z.array(teamMemberSchema).max(6).default([]),
    demoUrl: optionalSafeHttpUrl,
    githubUrl: optionalSafeHttpUrl,
    additionalNotes: z
      .string()
      .trim()
      .max(1500)
      .optional()
      .or(z.literal(""))
      .transform((v) => (v ? v : undefined)),
  })
  .superRefine((data, ctx) => {
    if (data.isTeamProject) {
      if (!data.teamName || data.teamName.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["teamName"],
          message: "Team name is required for team participation.",
        });
      }
      if (!data.teamLeader || data.teamLeader.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["teamLeader"],
          message: "Team leader name is required for team participation.",
        });
      }
    }
  });

export const visitorRegistrationSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(160),
  whatsappNumber: phoneSchema,
  collegeName: z.string().trim().min(2, "College name is required").max(180),
  courseDepartment: z.string().trim().min(2, "Course / Department is required").max(120),
  semesterYear: z.string().trim().min(1, "Semester / Year is required").max(60),
  preferredVisitDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid visit date (YYYY-MM-DD)"),
});

export const adminLoginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[^\s@]+@[^\s@]+$/, "Valid email or username required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const projectDecisionSchema = z
  .object({
    status: z.enum([
      "UNDER_REVIEW",
      "APPROVED",
      "REJECTED",
      "CHANGES_REQUESTED",
    ]),
    approvedShowcaseDate: z.string().trim().optional(),
    internalNotes: z.string().trim().max(2000).optional(),
    rejectionReason: z.string().trim().max(2000).optional(),
    changeRequestNote: z.string().trim().max(2000).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.status === "APPROVED" && !data.approvedShowcaseDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["approvedShowcaseDate"],
        message: "Select an approved Tech Gallery showcase date (21 or 22 Jan 2027).",
      });
    }
    if (data.status === "REJECTED" && (!data.rejectionReason || data.rejectionReason.length < 5)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["rejectionReason"],
        message: "Provide a clear rejection reason.",
      });
    }
    if (
      data.status === "CHANGES_REQUESTED" &&
      (!data.changeRequestNote || data.changeRequestNote.length < 5)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["changeRequestNote"],
        message: "Specify what changes are requested from the participant.",
      });
    }
  });

export const staffCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(160),
  password: z
    .string()
    .min(10, "Staff password must be at least 10 characters")
    .max(128),
  role: z.enum(["SUPER_ADMIN", "EVENT_ADMIN", "CHECKIN_STAFF"]),
});

export const checkInScanSchema = z.object({
  qrPayload: z.string().trim().min(10).max(512).optional(),
  ticketNumber: z.string().trim().min(4).max(60).optional(),
  method: z.enum(["QR_SCAN", "MANUAL_LOOKUP"]).default("QR_SCAN"),
  notes: z.string().trim().max(400).optional(),
});

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateImageBuffer(
  buffer: Buffer
): { ok: true; mime: "image/png" | "image/jpeg" | "image/webp"; ext: "png" | "jpg" | "webp" } | { ok: false; error: string } {
  if (buffer.length === 0) {
    return { ok: false, error: "Uploaded file is empty." };
  }
  if (buffer.length > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "Image must be 5 MB or smaller." };
  }

  // PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ok: true, mime: "image/png", ext: "png" };
  }

  // JPEG magic bytes: FF D8 FF
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return { ok: true, mime: "image/jpeg", ext: "jpg" };
  }

  // WebP magic bytes: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ok: true, mime: "image/webp", ext: "webp" };
  }

  return {
    ok: false,
    error: "Invalid image format. Only PNG, JPEG, and WebP images are allowed.",
  };
}
