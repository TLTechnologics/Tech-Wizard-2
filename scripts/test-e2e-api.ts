import "dotenv/config";
import crypto from "node:crypto";
import assert from "node:assert/strict";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { createPgPool, extractSchema } from "../src/lib/db-pool";
import { hashPassword } from "../src/lib/crypto";

const BASE_URL = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";

function extractCookie(res: Response): string {
  const setCookie = res.headers.get("set-cookie");
  if (!setCookie) return "";
  return setCookie.split(";")[0] ?? "";
}

async function main() {
  const pool = createPgPool(process.env.DATABASE_URL);
  const schema = extractSchema(process.env.DATABASE_URL);
  const adapter = new PrismaPg(pool, schema ? { schema } : undefined);
  const prisma = new PrismaClient({ adapter });

  const suffix = crypto.randomBytes(3).toString("hex");
  const superEmail = `test-super-${suffix}@techwizard-ljcca.example`;
  const staffEmail = `test-checkin-${suffix}@techwizard-ljcca.example`;
  const testPassword = `TwTest!${crypto.randomBytes(6).toString("hex")}`;

  let createdParticipantId = "";
  let createdVisitorEmail = `visitor-${suffix}@othercollege.example`;
  let superAdminId = "";
  let staffAdminId = "";

  try {
    console.log("1. Setting up temporary test Super Admin & Check-In Staff...");
    const superAdmin = await prisma.adminUser.create({
      data: {
        name: "Test Super Admin",
        email: superEmail,
        passwordHash: hashPassword(testPassword),
        role: "SUPER_ADMIN",
        isActive: true,
      },
    });
    superAdminId = superAdmin.id;

    const checkinStaff = await prisma.adminUser.create({
      data: {
        name: "Test Gate Staff",
        email: staffEmail,
        passwordHash: hashPassword(testPassword),
        role: "CHECKIN_STAFF",
        isActive: true,
      },
    });
    staffAdminId = checkinStaff.id;

    // ------------------------------------------------------------------
    // TEST F1: Unauthenticated Admin Access Rejection
    // ------------------------------------------------------------------
    console.log("2. [Test F] Verifying unauthenticated admin access is rejected...");
    const unauthApi = await fetch(`${BASE_URL}/api/admin/overview`);
    assert.equal(unauthApi.status, 401, "Unauthenticated API must return 401");

    const unauthPage = await fetch(`${BASE_URL}/admin`, { redirect: "manual" });
    assert.equal(unauthPage.status, 307, "Unauthenticated /admin must redirect");

    // ------------------------------------------------------------------
    // TEST A: Project Registration -> Submission -> Approval -> WhatsApp Log -> Tracking
    // ------------------------------------------------------------------
    console.log("3. [Test A] Testing multi-step project registration & thumbnail upload...");
    const pEmail = `creator-${suffix}@ljcca.example`;
    const pPhone = `+9198${String(Math.floor(10000000 + Math.random() * 89999999))}`;

    const step1Res = await fetch(`${BASE_URL}/api/participants/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Karan Mehta",
        email: pEmail,
        whatsappNumber: pPhone,
        collegeName: "LJ College of Computer Application (LJCCA)",
        courseDepartment: "BCA",
        semesterYear: "Semester 4",
        studentId: `LJ-${suffix}`,
        collegeType: "LJCCA",
      }),
    });
    assert.equal(step1Res.status, 201, "Step 1 registration should succeed");
    const step1Data = (await step1Res.json()) as {
      participantId: string;
      participantDraftToken: string;
    };
    createdParticipantId = step1Data.participantId;

    // Valid 1x1 PNG buffer
    const tinyPng = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
      "base64"
    );
    const form = new FormData();
    form.append("participantDraftToken", step1Data.participantDraftToken);
    form.append(
      "payload",
      JSON.stringify({
        participantId: step1Data.participantId,
        projectName: `Arcane Grid ${suffix}`,
        projectDescription:
          "An intelligent smart-campus energy monitoring and analytics prototype built by LJCCA students.",
        projectCategory: "IoT, Robotics & Embedded Systems",
        technologiesUsed: ["Next.js", "PostgreSQL", "ESP32"],
        isTeamProject: true,
        teamName: "Phoenix Coders",
        teamLeader: "Karan Mehta",
        teamMembers: [
          {
            fullName: "Riya Joshi",
            email: `riya-${suffix}@ljcca.example`,
            roleInTeam: "Hardware & Sensors",
          },
        ],
        demoUrl: "https://example.com/demo",
        githubUrl: "https://github.com/example/arcane-grid",
      })
    );
    form.append(
      "thumbnail",
      new Blob([tinyPng], { type: "image/png" }),
      "thumb.png"
    );

    const step2Res = await fetch(`${BASE_URL}/api/projects/submit`, {
      method: "POST",
      body: form,
    });
    assert.equal(step2Res.status, 201, "Step 2 project submission should return 201");
    const step2Data = (await step2Res.json()) as {
      referenceId: string;
      trackingToken: string;
      status: string;
      project: { id: string; thumbnailUrl: string | null };
    };
    assert.equal(step2Data.status, "PENDING");
    assert.ok(step2Data.project.thumbnailUrl, "Thumbnail URL should be generated");

    // Verify duplicate participant submission prevented
    const dupStep1 = await fetch(`${BASE_URL}/api/participants/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Karan Mehta",
        email: pEmail,
        whatsappNumber: pPhone,
        collegeName: "LJCCA",
        courseDepartment: "BCA",
        semesterYear: "Sem 4",
        collegeType: "LJCCA",
      }),
    });
    assert.equal(dupStep1.status, 409, "Duplicate participant submission must return 409");

    // Verify private thumbnail endpoint allows token access & blocks unauthenticated access
    const unauthFileRes = await fetch(
      `${BASE_URL}${step2Data.project.thumbnailUrl!.split("?")[0]}`
    );
    assert.equal(unauthFileRes.status, 403, "Private thumbnail must block unauthenticated access");

    const authFileRes = await fetch(`${BASE_URL}${step2Data.project.thumbnailUrl}`);
    assert.equal(authFileRes.status, 200, "Token-authorized thumbnail access must succeed");

    // Admin login & project approval (Test A + Test E WhatsApp graceful failure/not-configured)
    const superLogin = await fetch(`${BASE_URL}/api/admin/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: superEmail, password: testPassword }),
    });
    assert.equal(superLogin.status, 200);
    const superCookie = extractCookie(superLogin);

    const approveRes = await fetch(
      `${BASE_URL}/api/admin/projects/${step2Data.project.id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: superCookie,
        },
        body: JSON.stringify({
          status: "APPROVED",
          approvedShowcaseDate: "2027-01-21",
          internalNotes: "Verified during E2E test",
        }),
      }
    );
    assert.equal(approveRes.status, 200, "Approval must succeed even when WhatsApp API is unconfigured");
    const approveData = (await approveRes.json()) as {
      project: { status: string };
      whatsappResult: { status: string; logId: string; manualUrl: string };
    };
    assert.equal(approveData.project.status, "APPROVED");
    assert.ok(approveData.whatsappResult.logId, "WhatsApp log must be recorded");
    assert.ok(approveData.whatsappResult.manualUrl.startsWith("https://wa.me/"));

    // Verify public tracker shows APPROVED
    const trackRes = await fetch(
      `${BASE_URL}/api/projects/track?referenceId=${encodeURIComponent(step2Data.referenceId)}&token=${encodeURIComponent(step2Data.trackingToken)}`
    );
    assert.equal(trackRes.status, 200);
    const trackData = (await trackRes.json()) as {
      project: { status: string; approvedShowcaseDate: string };
    };
    assert.equal(trackData.project.status, "APPROVED");
    assert.equal(trackData.project.approvedShowcaseDate, "2027-01-21");

    // ------------------------------------------------------------------
    // TEST C: Unauthorized Date Enforcement (Backend + Database Level)
    // ------------------------------------------------------------------
    console.log("4. [Test C] Testing unauthorized date rejection (API + DB trigger)...");
    const badDateRes = await fetch(`${BASE_URL}/api/visitors/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Sneha Desai",
        email: createdVisitorEmail,
        whatsappNumber: `+9197${String(Math.floor(10000000 + Math.random() * 89999999))}`,
        collegeName: "Nirma University",
        courseDepartment: "B.Tech CSE",
        semesterYear: "Semester 6",
        preferredVisitDate: "2027-01-20",
      }),
    });
    assert.equal(badDateRes.status, 403, "API must reject 20 Jan external visitor registration");

    let dbRejected = false;
    try {
      await prisma.visitorRegistration.create({
        data: {
          fullName: "Direct DB Bypass Attempt",
          email: `db-bypass-${suffix}@example.edu`,
          whatsappNumber: "+919000000001",
          collegeName: "Bypass College",
          courseDepartment: "BCA",
          semesterYear: "Sem 2",
          preferredVisitDate: "2027-01-20",
        },
      });
    } catch (err) {
      dbRejected = String(err).includes("DB_ACCESS_RULE_VIOLATION");
    }
    assert.ok(dbRejected, "PostgreSQL trigger must reject direct DB insert for 20 Jan");

    // ------------------------------------------------------------------
    // TEST B & D: Visitor Ticket + PDF + QR Validation + Atomic Duplicate Check-In
    // ------------------------------------------------------------------
    console.log("5. [Test B & D] Testing visitor ticket, PDF download, QR check-in & duplicate block...");
    const vPhone = `+9196${String(Math.floor(10000000 + Math.random() * 89999999))}`;
    const visitorRes = await fetch(`${BASE_URL}/api/visitors/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Sneha Desai",
        email: createdVisitorEmail,
        whatsappNumber: vPhone,
        collegeName: "LD College of Engineering",
        courseDepartment: "IT",
        semesterYear: "Semester 6",
        preferredVisitDate: "2027-01-22",
      }),
    });
    assert.equal(visitorRes.status, 201);
    const visitorData = (await visitorRes.json()) as {
      ticketNumber: string;
      ticketAccessToken: string;
      pdfUrl: string;
    };

    const pdfRes = await fetch(`${BASE_URL}${visitorData.pdfUrl}`);
    assert.equal(pdfRes.status, 200);
    const pdfHeader = Buffer.from(await pdfRes.arrayBuffer())
      .subarray(0, 5)
      .toString("ascii");
    assert.equal(pdfHeader, "%PDF-", "Downloaded file must be a valid PDF");

    // Fetch raw opaque QR token from DB to simulate scanning the rendered QR
    const dbTicket = await prisma.ticket.findUnique({
      where: { ticketNumber: visitorData.ticketNumber },
    });
    assert.ok(dbTicket);
    const qrPayload = `TW27.${dbTicket.qrToken}.${dbTicket.qrSignature}`;

    // Login as Check-In Staff
    const staffLogin = await fetch(`${BASE_URL}/api/admin/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: staffEmail, password: testPassword }),
    });
    assert.equal(staffLogin.status, 200);
    const staffCookie = extractCookie(staffLogin);

    // Check-in Staff RBAC negative tests (Test F2)
    console.log("6. [Test F] Verifying CHECKIN_STAFF cannot approve projects or manage staff...");
    const staffApproveTry = await fetch(
      `${BASE_URL}/api/admin/projects/${step2Data.project.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Cookie: staffCookie },
        body: JSON.stringify({ status: "REJECTED", rejectionReason: "Unauthorized test" }),
      }
    );
    assert.equal(staffApproveTry.status, 403, "CHECKIN_STAFF must be blocked from project approval");

    const staffUsersTry = await fetch(`${BASE_URL}/api/admin/staff`, {
      headers: { Cookie: staffCookie },
    });
    assert.equal(staffUsersTry.status, 403, "CHECKIN_STAFF must be blocked from staff management");

    // Validate valid QR
    const val1 = await fetch(`${BASE_URL}/api/admin/checkin/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: staffCookie },
      body: JSON.stringify({ qrPayload, method: "QR_SCAN" }),
    });
    const val1Data = (await val1.json()) as { validationStatus: string; valid: boolean };
    assert.equal(val1Data.validationStatus, "VALID TICKET");
    assert.equal(val1Data.valid, true);

    // Record Check-In
    const rec1 = await fetch(`${BASE_URL}/api/admin/checkin/record`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: staffCookie },
      body: JSON.stringify({ qrPayload, method: "QR_SCAN" }),
    });
    assert.equal(rec1.status, 200);

    // Duplicate Check-In Attempt (Test D)
    const val2 = await fetch(`${BASE_URL}/api/admin/checkin/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: staffCookie },
      body: JSON.stringify({ qrPayload, method: "QR_SCAN" }),
    });
    const val2Data = (await val2.json()) as { validationStatus: string };
    assert.equal(val2Data.validationStatus, "ALREADY CHECKED IN");

    const rec2 = await fetch(`${BASE_URL}/api/admin/checkin/record`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: staffCookie },
      body: JSON.stringify({ qrPayload, method: "QR_SCAN" }),
    });
    assert.equal(rec2.status, 409, "Duplicate check-in record must return 409");

    // Invalid QR test
    const badQr = await fetch(`${BASE_URL}/api/admin/checkin/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: staffCookie },
      body: JSON.stringify({ qrPayload: "TW27.invalidtoken.invalidsig", method: "QR_SCAN" }),
    });
    const badQrData = (await badQr.json()) as { validationStatus: string };
    assert.equal(badQrData.validationStatus, "INVALID TICKET");

    console.log("ALL END-TO-END API & DATABASE TESTS PASSED!");
  } finally {
    console.log("Cleaning up temporary E2E test records...");
    if (createdParticipantId) {
      await prisma.participant
        .delete({ where: { id: createdParticipantId } })
        .catch(() => {});
    }
    await prisma.visitorRegistration
      .deleteMany({ where: { email: createdVisitorEmail } })
      .catch(() => {});
    await prisma.adminNotification
      .deleteMany({
        where: {
          OR: [
            { message: { contains: suffix } },
            { title: { contains: suffix } },
            { message: { contains: "Sneha Desai" } },
          ],
        },
      })
      .catch(() => {});
    if (staffAdminId) {
      await prisma.adminUser.delete({ where: { id: staffAdminId } }).catch(() => {});
    }
    if (superAdminId) {
      await prisma.adminUser.delete({ where: { id: superAdminId } }).catch(() => {});
    }
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((err) => {
  console.error("E2E API Test Failed:", err);
  process.exit(1);
});
