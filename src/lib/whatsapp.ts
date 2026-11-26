import { prisma } from "@/lib/prisma";
import {
  buildProjectApprovalWhatsAppMessage,
  formatDisplayVisitDate,
} from "@/lib/constants";
import { WhatsAppDeliveryStatus, WhatsAppMessageType } from "@/generated/prisma/client";

export function isWhatsAppConfigured(): boolean {
  return Boolean(
    process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() &&
      process.env.WHATSAPP_ACCESS_TOKEN?.trim()
  );
}

export function buildManualWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

function toMetaRecipientNumber(phone: string): string {
  return phone.replace(/[^\d]/g, "");
}

interface DispatchWhatsAppParams {
  recipientPhone: string;
  recipientName: string;
  messageType: WhatsAppMessageType;
  templateName?: string;
  templateComponents?: Array<{
    type: "body";
    parameters: Array<{ type: "text"; text: string }>;
  }>;
  messageBody: string;
  idempotencyKey: string;
  projectId?: string;
  ticketId?: string;
  isRetry?: boolean;
}

export interface WhatsAppDispatchResult {
  logId: string;
  status: WhatsAppDeliveryStatus;
  configured: boolean;
  providerMessageId?: string | null;
  errorMessage?: string | null;
  manualUrl: string;
  deduplicated?: boolean;
}

export async function dispatchWhatsAppMessage(
  params: DispatchWhatsAppParams
): Promise<WhatsAppDispatchResult> {
  const manualUrl = buildManualWhatsAppUrl(
    params.recipientPhone,
    params.messageBody
  );

  // Prevent duplicate sends using idempotency key unless explicitly retrying a non-sent message
  const existing = await prisma.whatsAppMessageLog.findUnique({
    where: { idempotencyKey: params.idempotencyKey },
  });

  if (existing && (existing.status === "SENT" || existing.status === "DELIVERED")) {
    return {
      logId: existing.id,
      status: existing.status,
      configured: isWhatsAppConfigured(),
      providerMessageId: existing.providerMessageId,
      errorMessage: null,
      manualUrl,
      deduplicated: true,
    };
  }

  const log = existing
    ? await prisma.whatsAppMessageLog.update({
        where: { id: existing.id },
        data: {
          messageBody: params.messageBody,
          lastAttemptAt: new Date(),
          retryCount: params.isRetry ? existing.retryCount + 1 : existing.retryCount,
        },
      })
    : await prisma.whatsAppMessageLog.create({
        data: {
          recipientPhone: params.recipientPhone,
          recipientName: params.recipientName,
          messageType: params.messageType,
          templateName: params.templateName ?? null,
          messageBody: params.messageBody,
          idempotencyKey: params.idempotencyKey,
          projectId: params.projectId ?? null,
          ticketId: params.ticketId ?? null,
          status: "PENDING",
          lastAttemptAt: new Date(),
        },
      });

  if (!isWhatsAppConfigured()) {
    const errorMessage =
      "WhatsApp Business Cloud API credentials (WHATSAPP_PHONE_NUMBER_ID / WHATSAPP_ACCESS_TOKEN) are not configured. Use manual WhatsApp confirmation or configure credentials.";

    const updated = await prisma.whatsAppMessageLog.update({
      where: { id: log.id },
      data: {
        status: "NOT_CONFIGURED",
        errorMessage,
        lastAttemptAt: new Date(),
      },
    });

    await prisma.adminNotification.create({
      data: {
        type: "WHATSAPP_FAILURE",
        title: "WhatsApp API Not Configured",
        message: `Confirmation for ${params.recipientName} (${params.recipientPhone}) could not auto-send because Meta Cloud API credentials are missing. Manual fallback available.`,
        linkUrl: "/admin/whatsapp",
        metadata: { logId: updated.id, projectId: params.projectId ?? null },
      },
    });

    return {
      logId: updated.id,
      status: updated.status,
      configured: false,
      errorMessage,
      manualUrl,
    };
  }

  const version = process.env.WHATSAPP_API_VERSION?.trim() || "v21.0";
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!.trim();
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN!.trim();
  const languageCode = process.env.WHATSAPP_TEMPLATE_LANGUAGE?.trim() || "en";
  const allowTextFallback =
    process.env.WHATSAPP_ALLOW_TEXT_FALLBACK?.trim() === "true";

  const endpoint = `https://graph.facebook.com/${version}/${phoneNumberId}/messages`;

  const payload =
    params.templateName && !allowTextFallback
      ? {
          messaging_product: "whatsapp",
          to: toMetaRecipientNumber(params.recipientPhone),
          type: "template",
          template: {
            name: params.templateName,
            language: { code: languageCode },
            components: params.templateComponents ?? [],
          },
        }
      : {
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: toMetaRecipientNumber(params.recipientPhone),
          type: "text",
          text: {
            preview_url: false,
            body: params.messageBody,
          },
        };

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });

    const data = (await response.json().catch(() => ({}))) as {
      messages?: Array<{ id?: string }>;
      error?: { message?: string; code?: number };
    };

    if (!response.ok || !data.messages?.[0]?.id) {
      const apiError =
        data.error?.message ||
        `WhatsApp API returned HTTP ${response.status}`;

      const updated = await prisma.whatsAppMessageLog.update({
        where: { id: log.id },
        data: {
          status: "FAILED",
          errorMessage: apiError,
          lastAttemptAt: new Date(),
        },
      });

      await prisma.adminNotification.create({
        data: {
          type: "WHATSAPP_FAILURE",
          title: "WhatsApp Delivery Failed",
          message: `Failed to send WhatsApp message to ${params.recipientName} (${params.recipientPhone}): ${apiError}`,
          linkUrl: "/admin/whatsapp",
          metadata: {
            logId: updated.id,
            projectId: params.projectId ?? null,
            ticketId: params.ticketId ?? null,
          },
        },
      });

      return {
        logId: updated.id,
        status: updated.status,
        configured: true,
        errorMessage: apiError,
        manualUrl,
      };
    }

    const providerMessageId = data.messages[0].id;
    const updated = await prisma.whatsAppMessageLog.update({
      where: { id: log.id },
      data: {
        status: "SENT",
        providerMessageId,
        errorMessage: null,
        sentAt: new Date(),
        lastAttemptAt: new Date(),
      },
    });

    return {
      logId: updated.id,
      status: updated.status,
      configured: true,
      providerMessageId,
      errorMessage: null,
      manualUrl,
    };
  } catch (err) {
    const errMsg =
      err instanceof Error ? err.message : "Network error contacting WhatsApp API";

    const updated = await prisma.whatsAppMessageLog.update({
      where: { id: log.id },
      data: {
        status: "RETRY_SCHEDULED",
        errorMessage: errMsg,
        lastAttemptAt: new Date(),
      },
    });

    await prisma.adminNotification.create({
      data: {
        type: "WHATSAPP_FAILURE",
        title: "WhatsApp Delivery Error (Retry Needed)",
        message: `Delivery attempt for ${params.recipientName} failed: ${errMsg}`,
        linkUrl: "/admin/whatsapp",
        metadata: { logId: updated.id, projectId: params.projectId ?? null },
      },
    });

    return {
      logId: updated.id,
      status: updated.status,
      configured: true,
      errorMessage: errMsg,
      manualUrl,
    };
  }
}

export async function sendProjectApprovalWhatsApp(params: {
  projectId: string;
  participantName: string;
  whatsappNumber: string;
  projectName: string;
  approvedShowcaseDate: string;
  isRetry?: boolean;
}): Promise<WhatsAppDispatchResult> {
  const messageBody = buildProjectApprovalWhatsAppMessage({
    participantName: params.participantName,
    projectName: params.projectName,
    approvedShowcaseDate: params.approvedShowcaseDate,
  });

  const templateName =
    process.env.WHATSAPP_APPROVAL_TEMPLATE_NAME?.trim() ||
    "tech_wizard_project_approval";

  return dispatchWhatsAppMessage({
    recipientPhone: params.whatsappNumber,
    recipientName: params.participantName,
    messageType: "PROJECT_APPROVAL",
    templateName,
    templateComponents: [
      {
        type: "body",
        parameters: [
          { type: "text", text: params.participantName },
          { type: "text", text: params.projectName },
          {
            type: "text",
            text: formatDisplayVisitDate(params.approvedShowcaseDate),
          },
        ],
      },
    ],
    messageBody,
    idempotencyKey: `project-approval:${params.projectId}:${params.approvedShowcaseDate}`,
    projectId: params.projectId,
    isRetry: params.isRetry,
  });
}

export async function sendVisitorTicketWhatsApp(params: {
  ticketId: string;
  ticketNumber: string;
  visitorName: string;
  whatsappNumber: string;
  visitDate: string;
  ticketViewUrl: string;
}): Promise<WhatsAppDispatchResult> {
  const formattedDate = formatDisplayVisitDate(params.visitDate);
  const messageBody = `Greetings, ${params.visitorName}!

Your Tech Gallery visitor pass for TECH WIZARD 2027, hosted & organized by LJCCA and AiRA Lab, is confirmed.

Ticket ID: ${params.ticketNumber}
Visit Date: ${formattedDate}
Pass Link: ${params.ticketViewUrl}

Please present the QR code at the Tech Gallery entry desk.

— Team Tech Wizard
LJCCA | AiRA Lab`;

  const templateName =
    process.env.WHATSAPP_TICKET_TEMPLATE_NAME?.trim() ||
    "tech_wizard_visitor_ticket";

  return dispatchWhatsAppMessage({
    recipientPhone: params.whatsappNumber,
    recipientName: params.visitorName,
    messageType: "VISITOR_TICKET",
    templateName,
    templateComponents: [
      {
        type: "body",
        parameters: [
          { type: "text", text: params.visitorName },
          { type: "text", text: params.ticketNumber },
          { type: "text", text: formattedDate },
          { type: "text", text: params.ticketViewUrl },
        ],
      },
    ],
    messageBody,
    idempotencyKey: `visitor-ticket:${params.ticketId}`,
    ticketId: params.ticketId,
  });
}
