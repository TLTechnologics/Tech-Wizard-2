import "dotenv/config";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { chromium } from "playwright-core";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { createPgPool, extractSchema } from "../src/lib/db-pool";
import { hashPassword } from "../src/lib/crypto";

const BASE_URL = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";
const CHROME_PATH =
  process.env.CHROME_PATH ||
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

async function main() {
  const pool = createPgPool(process.env.DATABASE_URL);
  const schema = extractSchema(process.env.DATABASE_URL);
  const prisma = new PrismaClient({
    adapter: new PrismaPg(pool, schema ? { schema } : undefined),
  });

  const suffix = crypto.randomBytes(3).toString("hex");
  const adminEmail = `ui-admin-${suffix}@techwizard-ljcca.example`;
  const adminPass = `UiTestPass!${suffix}`;
  const admin = await prisma.adminUser.create({
    data: {
      name: "UI Verification Admin",
      email: adminEmail,
      passwordHash: hashPassword(adminPass),
      role: "SUPER_ADMIN",
      isActive: true,
    },
  });

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
  });

  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const serverErrors: string[] = [];
  const visitorTestEmail = `ui-visitor-${suffix}@college.edu`;

  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });

    // Inject PerformanceObserver before navigation to capture LCP, CLS, Long Tasks
    await context.addInitScript(() => {
      const w = window as unknown as {
        __perf: { lcp: number; cls: number; longTasks: number[] };
      };
      w.__perf = { lcp: 0, cls: 0, longTasks: [] };

      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            w.__perf.lcp = Math.max(w.__perf.lcp, entry.startTime);
          }
        }).observe({ type: "largest-contentful-paint", buffered: true });

        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as Array<
            PerformanceEntry & { hadRecentInput?: boolean; value?: number }
          >) {
            if (!entry.hadRecentInput) {
              w.__perf.cls += entry.value || 0;
            }
          }
        }).observe({ type: "layout-shift", buffered: true });

        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            w.__perf.longTasks.push(Math.round(entry.duration));
          }
        }).observe({ type: "longtask", buffered: true });
      } catch {
        // Ignore unsupported observers
      }
    });

    const page = await context.newPage();
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("response", (res) => {
      if (res.status() >= 500) {
        serverErrors.push(`${res.status()} ${res.url()}`);
      }
    });

    // 1. Homepage load & custom MP4 loader test
    await page.goto(BASE_URL, { waitUntil: "networkidle" });

    const enterBtn = page.getByRole("button", { name: /Enter Academy/i });
    if (await enterBtn.isVisible().catch(() => false)) {
      const videoSrc = await page.locator("video").getAttribute("src");
      assert.equal(videoSrc, "/media/tech-wizard-loader.mp4");
      await enterBtn.click();
    }

    // Verify loader does NOT replay on reload in same session
    await page.reload({ waitUntil: "networkidle" });
    const replayVisible = await page
      .getByRole("button", { name: /Enter Academy/i })
      .isVisible()
      .catch(() => false);
    assert.equal(
      replayVisible,
      false,
      "Loader must not replay on subsequent visit in same session"
    );

    const desktopOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    assert.equal(
      desktopOverflow,
      false,
      "Desktop homepage must have zero horizontal overflow"
    );

    const heroTitle = await page.locator("h1").textContent();
    assert.ok(heroTitle?.includes("TECH WIZARD"), "Hero heading must render");

    // Verify branding hierarchy: LJCCA & AiRA Lab as hosts/organizers, TL TECHNOLOGICS strictly footer credit
    const bodyText = await page.locator("body").innerText();
    assert.ok(bodyText.includes("LJCCA"), "Official host LJCCA must be shown");
    assert.ok(bodyText.includes("AiRA Lab"), "Official organizer AiRA Lab must be shown");
    const footerText = await page.locator("footer").innerText();
    assert.ok(
      footerText.includes("Website Designed & Developed by TL TECHNOLOGICS"),
      "Discreet TL TECHNOLOGICS credit must appear in footer"
    );

    // Scroll through all 8 house-themed sections and measure scroll FPS + Web Vitals
    const scrollStats = await page.evaluate(`(async () => {
      const frameDeltas = [];
      let last = performance.now();
      let running = true;
      function sampleFrame(now) {
        frameDeltas.push(now - last);
        last = now;
        if (running) requestAnimationFrame(sampleFrame);
      }
      requestAnimationFrame(sampleFrame);

      const steps = 8;
      const totalHeight = document.body.scrollHeight;
      for (let i = 1; i <= steps; i++) {
        window.scrollTo({ top: (totalHeight * i) / steps, behavior: "instant" });
        await new Promise((r) => setTimeout(r, 80));
      }
      await new Promise((r) => setTimeout(r, 250));
      running = false;

      const nav = performance.getEntriesByType("navigation")[0];
      const perf = window.__perf;
      const avgFrameMs =
        frameDeltas.length > 1
          ? frameDeltas.slice(1).reduce((a, b) => a + b, 0) /
            (frameDeltas.length - 1)
          : 16.6;

      return {
        domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : 0,
        loadMs: nav ? Math.round(nav.loadEventEnd) : 0,
        lcpMs: Math.round(perf.lcp),
        cls: Number(perf.cls.toFixed(4)),
        longTaskCount: perf.longTasks.length,
        maxLongTaskMs: perf.longTasks.length ? Math.max(...perf.longTasks) : 0,
        estimatedFps: Math.round(1000 / Math.max(1, avgFrameMs)),
      };
    })()`) as {
      domContentLoadedMs: number;
      loadMs: number;
      lcpMs: number;
      cls: number;
      longTaskCount: number;
      maxLongTaskMs: number;
      estimatedFps: number;
    };
    console.log("Desktop Homepage Core Web Vitals & Scroll Perf:", scrollStats);
    assert.ok(
      scrollStats.cls < 0.1,
      `CLS should stay under 0.1 (got ${scrollStats.cls})`
    );
    assert.ok(
      scrollStats.lcpMs < 2500,
      `LCP should stay under 2500ms (got ${scrollStats.lcpMs}ms)`
    );

    // 2. Test Talking Sorting Hat interaction
    await page
      .getByRole("button", { name: /Open Talking Enchanted Hat Guide/i })
      .click();
    await page
      .getByPlaceholder(/Ask about schedule/i)
      .fill("When can external college students visit?");
    await page.getByRole("button", { name: /Send question/i }).click();
    await page
      .getByText(/exclusively on 21 January 2027 and 22 January 2027/i)
      .waitFor({ timeout: 8000 });
    await page.getByRole("button", { name: /Close Enchanted Hat/i }).click();

    // 3. Test Visitor Tickets UI & generate real ticket in Chrome
    await page.goto(`${BASE_URL}/tickets`, { waitUntil: "networkidle" });
    const hasJan21 = await page
      .getByRole("button", { name: /21 January 2027/i })
      .isVisible();
    const hasJan22 = await page
      .getByRole("button", { name: /22 January 2027/i })
      .isVisible();
    const hasJan20Button = await page
      .locator("button", { hasText: "20 January 2027" })
      .count();
    assert.equal(hasJan21, true);
    assert.equal(hasJan22, true);
    assert.equal(
      hasJan20Button,
      0,
      "20 January must never be selectable for visitor tickets"
    );

    await page.getByRole("button", { name: /21 January 2027/i }).click();
    await page.getByPlaceholder("e.g. Diya Shah").fill("Diya Patel");
    await page.getByPlaceholder("diya@college.edu").fill(visitorTestEmail);
    await page.getByPlaceholder("+91 98765 43210").first().fill(
      `+9195${String(Math.floor(10000000 + Math.random() * 89999999))}`
    );
    await page
      .getByPlaceholder("Your College / University")
      .fill("Gujarat Technological University");
    await page
      .getByPlaceholder("e.g. B.Tech CE / BCA / B.Sc CS")
      .fill("B.Tech CE");
    await page
      .getByPlaceholder("e.g. Semester 6 / 3rd Year")
      .fill("Semester 6");
    await page
      .getByRole("button", { name: /Generate Digital Visitor Ticket/i })
      .click();
    await page.getByText("Official Tech Gallery Visitor Invitation").waitFor({
      timeout: 10000,
    });
    const qrImgSrc = await page
      .locator('img[alt^="QR Code for"]')
      .getAttribute("src");
    assert.ok(
      qrImgSrc?.startsWith("data:image/png;base64,"),
      "Digital invitation must render QR data URI"
    );

    // 4. Test Project Registration & Track pages render cleanly
    await page.goto(`${BASE_URL}/register-project`, { waitUntil: "networkidle" });
    await page.getByText("Step 1 — Participant Details").waitFor();

    await page.goto(`${BASE_URL}/track`, { waitUntil: "networkidle" });
    await page.getByText("Track Your Project Submission").waitFor();

    // 5. Test Admin Login & All Dashboard Views
    await page.goto(`${BASE_URL}/admin/login`, { waitUntil: "networkidle" });
    await page
      .getByPlaceholder("admin@techwizard-ljcca.example")
      .fill(adminEmail);
    await page.getByPlaceholder("Enter your password").fill(adminPass);
    await page.getByRole("button", { name: /Sign In to Dashboard/i }).click();
    await page.waitForURL("**/admin", { timeout: 10000 });
    await page.getByText("Event Dashboard Overview").waitFor();

    for (const adminPath of [
      "/admin/projects",
      "/admin/visitors",
      "/admin/check-in",
      "/admin/whatsapp",
      "/admin/events",
      "/admin/staff",
      "/admin/notifications",
    ]) {
      await page.goto(`${BASE_URL}${adminPath}`, { waitUntil: "networkidle" });
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
      );
      assert.equal(overflow, false, `${adminPath} must not overflow horizontally`);
    }

    await context.close();

    // 6. Mobile Responsiveness Check (390x844) across public & admin pages
    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
    });
    const mobilePage = await mobileCtx.newPage();
    mobilePage.on("pageerror", (err) => pageErrors.push(err.message));

    for (const mobPath of ["/", "/register-project", "/tickets", "/track"]) {
      await mobilePage.goto(`${BASE_URL}${mobPath}`, {
        waitUntil: "networkidle",
      });
      const mobileOverflow = await mobilePage.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
      );
      assert.equal(
        mobileOverflow,
        false,
        `Mobile ${mobPath} must have zero horizontal overflow`
      );
    }
    await mobileCtx.close();

    assert.equal(
      pageErrors.length,
      0,
      `Uncaught page errors: ${pageErrors.join("; ")}`
    );
    assert.equal(
      consoleErrors.length,
      0,
      `Console errors: ${consoleErrors.join("; ")}`
    );
    assert.equal(
      serverErrors.length,
      0,
      `HTTP 5xx errors: ${serverErrors.join("; ")}`
    );

    console.log("ALL BROWSER UI, CORE WEB VITALS & RESPONSIVENESS TESTS PASSED!");
  } finally {
    await browser.close();
    await prisma.visitorRegistration
      .deleteMany({ where: { email: visitorTestEmail } })
      .catch(() => { });
    await prisma.adminNotification
      .deleteMany({ where: { message: { contains: "Diya Patel" } } })
      .catch(() => { });
    await prisma.adminUser.delete({ where: { id: admin.id } }).catch(() => { });
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((err) => {
  console.error("E2E Browser Test Failed:", err);
  process.exit(1);
});
