-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "AdminRole" AS ENUM ('SUPER_ADMIN', 'EVENT_ADMIN', 'CHECKIN_STAFF');

-- CreateEnum
CREATE TYPE "CollegeType" AS ENUM ('LJCCA', 'EXTERNAL');

-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'CHANGES_REQUESTED');

-- CreateEnum
CREATE TYPE "VisitorStatus" AS ENUM ('CONFIRMED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "TicketStatus" AS ENUM ('ACTIVE', 'CHECKED_IN', 'CANCELLED');

-- CreateEnum
CREATE TYPE "CheckInMethod" AS ENUM ('QR_SCAN', 'MANUAL_LOOKUP');

-- CreateEnum
CREATE TYPE "WhatsAppMessageType" AS ENUM ('PROJECT_APPROVAL', 'VISITOR_TICKET', 'MANUAL_CONFIRMATION');

-- CreateEnum
CREATE TYPE "WhatsAppDeliveryStatus" AS ENUM ('PENDING', 'SENT', 'DELIVERED', 'FAILED', 'RETRY_SCHEDULED', 'NOT_CONFIGURED');

-- CreateEnum
CREATE TYPE "EventCategory" AS ENUM ('WORKSHOP', 'HACKATHON', 'TECH_GALLERY', 'CEREMONY');

-- CreateEnum
CREATE TYPE "EventAccessCategory" AS ENUM ('LJCCA_ONLY', 'LJCCA_AND_EXTERNAL', 'AUTHORIZED_ATTENDEES');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('NEW_SUBMISSION', 'NEW_VISITOR', 'PENDING_APPROVAL', 'WHATSAPP_FAILURE', 'CHECK_IN', 'SYSTEM');

-- CreateTable
CREATE TABLE "AdminUser" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "AdminRole" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminSession" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "adminUserId" TEXT NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StaffPermission" (
    "id" TEXT NOT NULL,
    "role" "AdminRole",
    "adminUserId" TEXT,
    "permissionKey" TEXT NOT NULL,
    "isGranted" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StaffPermission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Participant" (
    "id" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "whatsappNumber" TEXT NOT NULL,
    "collegeName" TEXT NOT NULL,
    "courseDepartment" TEXT NOT NULL,
    "semesterYear" TEXT NOT NULL,
    "studentId" TEXT,
    "collegeType" "CollegeType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Participant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "referenceId" TEXT NOT NULL,
    "trackingTokenHash" TEXT NOT NULL,
    "participantId" TEXT NOT NULL,
    "projectName" TEXT NOT NULL,
    "projectDescription" TEXT NOT NULL,
    "projectCategory" TEXT NOT NULL,
    "technologiesUsed" TEXT[],
    "isTeamProject" BOOLEAN NOT NULL DEFAULT false,
    "teamName" TEXT,
    "teamLeader" TEXT,
    "thumbnailPath" TEXT,
    "thumbnailMime" TEXT,
    "demoUrl" TEXT,
    "githubUrl" TEXT,
    "additionalNotes" TEXT,
    "status" "ProjectStatus" NOT NULL DEFAULT 'PENDING',
    "approvedShowcaseDate" TEXT,
    "internalNotes" TEXT,
    "rejectionReason" TEXT,
    "changeRequestNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectTeamMember" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "whatsappNumber" TEXT,
    "collegeName" TEXT,
    "courseDepartment" TEXT,
    "semesterYear" TEXT,
    "roleInTeam" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProjectTeamMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectApprovalHistory" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "adminUserId" TEXT,
    "previousStatus" "ProjectStatus" NOT NULL,
    "newStatus" "ProjectStatus" NOT NULL,
    "internalNote" TEXT,
    "publicFeedback" TEXT,
    "approvedShowcaseDate" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProjectApprovalHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VisitorRegistration" (
    "id" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "whatsappNumber" TEXT NOT NULL,
    "collegeName" TEXT NOT NULL,
    "courseDepartment" TEXT NOT NULL,
    "semesterYear" TEXT NOT NULL,
    "preferredVisitDate" TEXT NOT NULL,
    "status" "VisitorStatus" NOT NULL DEFAULT 'CONFIRMED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VisitorRegistration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ticket" (
    "id" TEXT NOT NULL,
    "ticketNumber" TEXT NOT NULL,
    "qrToken" TEXT NOT NULL,
    "qrSignature" TEXT NOT NULL,
    "visitorRegistrationId" TEXT NOT NULL,
    "visitDate" TEXT NOT NULL,
    "status" "TicketStatus" NOT NULL DEFAULT 'ACTIVE',
    "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "emailSentAt" TIMESTAMP(3),
    "whatsappSentAt" TIMESTAMP(3),

    CONSTRAINT "Ticket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TicketCheckIn" (
    "id" TEXT NOT NULL,
    "ticketId" TEXT NOT NULL,
    "checkedInById" TEXT NOT NULL,
    "eventDate" TEXT NOT NULL,
    "checkedInAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "method" "CheckInMethod" NOT NULL DEFAULT 'QR_SCAN',
    "notes" TEXT,

    CONSTRAINT "TicketCheckIn_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WhatsAppMessageLog" (
    "id" TEXT NOT NULL,
    "recipientPhone" TEXT NOT NULL,
    "recipientName" TEXT NOT NULL,
    "messageType" "WhatsAppMessageType" NOT NULL,
    "templateName" TEXT,
    "messageBody" TEXT NOT NULL,
    "idempotencyKey" TEXT NOT NULL,
    "projectId" TEXT,
    "ticketId" TEXT,
    "status" "WhatsAppDeliveryStatus" NOT NULL DEFAULT 'PENDING',
    "providerMessageId" TEXT,
    "errorMessage" TEXT,
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "lastAttemptAt" TIMESTAMP(3),
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WhatsAppMessageLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventSchedule" (
    "id" TEXT NOT NULL,
    "dayNumber" INTEGER NOT NULL,
    "eventDate" TEXT NOT NULL,
    "displayDate" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "category" "EventCategory" NOT NULL,
    "description" TEXT NOT NULL,
    "accessCategory" "EventAccessCategory" NOT NULL,
    "accessLabel" TEXT NOT NULL,
    "isExternalAllowed" BOOLEAN NOT NULL DEFAULT false,
    "registrationOpen" BOOLEAN NOT NULL DEFAULT true,
    "capacity" INTEGER NOT NULL DEFAULT 300,
    "houseTheme" TEXT NOT NULL,
    "iconName" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EventSchedule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventAccessRule" (
    "id" TEXT NOT NULL,
    "ruleKey" TEXT NOT NULL,
    "eventScheduleId" TEXT,
    "allowExternalVisitors" BOOLEAN NOT NULL DEFAULT false,
    "isLockedCriticalRule" BOOLEAN NOT NULL DEFAULT true,
    "lockReason" TEXT NOT NULL,
    "lastAuthorizedReason" TEXT,
    "updatedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EventAccessRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SystemSetting" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT,
    "updatedById" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SystemSetting_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminNotification" (
    "id" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "linkUrl" TEXT,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminNotification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_email_key" ON "AdminUser"("email");

-- CreateIndex
CREATE INDEX "AdminUser_role_isActive_idx" ON "AdminUser"("role", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "AdminSession_tokenHash_key" ON "AdminSession"("tokenHash");

-- CreateIndex
CREATE INDEX "AdminSession_adminUserId_idx" ON "AdminSession"("adminUserId");

-- CreateIndex
CREATE INDEX "AdminSession_expiresAt_idx" ON "AdminSession"("expiresAt");

-- CreateIndex
CREATE INDEX "StaffPermission_adminUserId_permissionKey_idx" ON "StaffPermission"("adminUserId", "permissionKey");

-- CreateIndex
CREATE UNIQUE INDEX "StaffPermission_role_permissionKey_key" ON "StaffPermission"("role", "permissionKey");

-- CreateIndex
CREATE UNIQUE INDEX "Participant_email_key" ON "Participant"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Participant_whatsappNumber_key" ON "Participant"("whatsappNumber");

-- CreateIndex
CREATE INDEX "Participant_collegeType_idx" ON "Participant"("collegeType");

-- CreateIndex
CREATE UNIQUE INDEX "Project_referenceId_key" ON "Project"("referenceId");

-- CreateIndex
CREATE INDEX "Project_status_createdAt_idx" ON "Project"("status", "createdAt");

-- CreateIndex
CREATE INDEX "Project_participantId_idx" ON "Project"("participantId");

-- CreateIndex
CREATE INDEX "Project_projectCategory_idx" ON "Project"("projectCategory");

-- CreateIndex
CREATE INDEX "ProjectTeamMember_projectId_idx" ON "ProjectTeamMember"("projectId");

-- CreateIndex
CREATE INDEX "ProjectApprovalHistory_projectId_createdAt_idx" ON "ProjectApprovalHistory"("projectId", "createdAt");

-- CreateIndex
CREATE INDEX "VisitorRegistration_preferredVisitDate_idx" ON "VisitorRegistration"("preferredVisitDate");

-- CreateIndex
CREATE INDEX "VisitorRegistration_collegeName_idx" ON "VisitorRegistration"("collegeName");

-- CreateIndex
CREATE UNIQUE INDEX "VisitorRegistration_email_preferredVisitDate_key" ON "VisitorRegistration"("email", "preferredVisitDate");

-- CreateIndex
CREATE UNIQUE INDEX "VisitorRegistration_whatsappNumber_preferredVisitDate_key" ON "VisitorRegistration"("whatsappNumber", "preferredVisitDate");

-- CreateIndex
CREATE UNIQUE INDEX "Ticket_ticketNumber_key" ON "Ticket"("ticketNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Ticket_qrToken_key" ON "Ticket"("qrToken");

-- CreateIndex
CREATE UNIQUE INDEX "Ticket_visitorRegistrationId_key" ON "Ticket"("visitorRegistrationId");

-- CreateIndex
CREATE INDEX "Ticket_visitDate_status_idx" ON "Ticket"("visitDate", "status");

-- CreateIndex
CREATE UNIQUE INDEX "TicketCheckIn_ticketId_key" ON "TicketCheckIn"("ticketId");

-- CreateIndex
CREATE INDEX "TicketCheckIn_eventDate_checkedInAt_idx" ON "TicketCheckIn"("eventDate", "checkedInAt");

-- CreateIndex
CREATE UNIQUE INDEX "WhatsAppMessageLog_idempotencyKey_key" ON "WhatsAppMessageLog"("idempotencyKey");

-- CreateIndex
CREATE INDEX "WhatsAppMessageLog_status_createdAt_idx" ON "WhatsAppMessageLog"("status", "createdAt");

-- CreateIndex
CREATE INDEX "WhatsAppMessageLog_projectId_idx" ON "WhatsAppMessageLog"("projectId");

-- CreateIndex
CREATE INDEX "WhatsAppMessageLog_ticketId_idx" ON "WhatsAppMessageLog"("ticketId");

-- CreateIndex
CREATE UNIQUE INDEX "EventSchedule_eventDate_key" ON "EventSchedule"("eventDate");

-- CreateIndex
CREATE UNIQUE INDEX "EventSchedule_slug_key" ON "EventSchedule"("slug");

-- CreateIndex
CREATE INDEX "EventSchedule_sortOrder_idx" ON "EventSchedule"("sortOrder");

-- CreateIndex
CREATE INDEX "EventSchedule_isExternalAllowed_idx" ON "EventSchedule"("isExternalAllowed");

-- CreateIndex
CREATE UNIQUE INDEX "EventAccessRule_ruleKey_key" ON "EventAccessRule"("ruleKey");

-- CreateIndex
CREATE UNIQUE INDEX "SystemSetting_key_key" ON "SystemSetting"("key");

-- CreateIndex
CREATE INDEX "SystemSetting_category_idx" ON "SystemSetting"("category");

-- CreateIndex
CREATE INDEX "AdminNotification_isRead_createdAt_idx" ON "AdminNotification"("isRead", "createdAt");

-- AddForeignKey
ALTER TABLE "AdminSession" ADD CONSTRAINT "AdminSession_adminUserId_fkey" FOREIGN KEY ("adminUserId") REFERENCES "AdminUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StaffPermission" ADD CONSTRAINT "StaffPermission_adminUserId_fkey" FOREIGN KEY ("adminUserId") REFERENCES "AdminUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "Participant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectTeamMember" ADD CONSTRAINT "ProjectTeamMember_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectApprovalHistory" ADD CONSTRAINT "ProjectApprovalHistory_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectApprovalHistory" ADD CONSTRAINT "ProjectApprovalHistory_adminUserId_fkey" FOREIGN KEY ("adminUserId") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_visitorRegistrationId_fkey" FOREIGN KEY ("visitorRegistrationId") REFERENCES "VisitorRegistration"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TicketCheckIn" ADD CONSTRAINT "TicketCheckIn_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "Ticket"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TicketCheckIn" ADD CONSTRAINT "TicketCheckIn_checkedInById_fkey" FOREIGN KEY ("checkedInById") REFERENCES "AdminUser"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WhatsAppMessageLog" ADD CONSTRAINT "WhatsAppMessageLog_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WhatsAppMessageLog" ADD CONSTRAINT "WhatsAppMessageLog_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "Ticket"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventAccessRule" ADD CONSTRAINT "EventAccessRule_eventScheduleId_fkey" FOREIGN KEY ("eventScheduleId") REFERENCES "EventSchedule"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventAccessRule" ADD CONSTRAINT "EventAccessRule_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SystemSetting" ADD CONSTRAINT "SystemSetting_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;
