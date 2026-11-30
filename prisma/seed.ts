import "dotenv/config";
import { PrismaClient, AdminRole } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { createPgPool, extractSchema } from "../src/lib/db-pool";
import {
  OFFICIAL_SCHEDULE_SEED,
  ROLE_PERMISSIONS,
} from "../src/lib/constants";
import { DEFAULT_SETTINGS } from "../src/lib/settings";

async function main() {
  const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  const pool = createPgPool(connectionString);
  const schema = extractSchema(connectionString);
  const adapter = new PrismaPg(pool, schema ? { schema } : undefined);
  const prisma = new PrismaClient({ adapter });

  try {
    console.log("Seeding TECH WIZARD 2027 schedule, access rules, permissions, and settings...");

    // 1. Official 7-day schedule
    for (const day of OFFICIAL_SCHEDULE_SEED) {
      const event = await prisma.eventSchedule.upsert({
        where: { eventDate: day.eventDate },
        update: {
          dayNumber: day.dayNumber,
          displayDate: day.displayDate,
          title: day.title,
          slug: day.slug,
          category: day.category,
          description: day.description,
          accessCategory: day.accessCategory,
          accessLabel: day.accessLabel,
          isExternalAllowed: day.isExternalAllowed,
          houseTheme: day.houseTheme,
          iconName: day.iconName,
          sortOrder: day.sortOrder,
        },
        create: {
          dayNumber: day.dayNumber,
          eventDate: day.eventDate,
          displayDate: day.displayDate,
          title: day.title,
          slug: day.slug,
          category: day.category,
          description: day.description,
          accessCategory: day.accessCategory,
          accessLabel: day.accessLabel,
          isExternalAllowed: day.isExternalAllowed,
          registrationOpen: day.registrationOpen,
          capacity: day.capacity,
          houseTheme: day.houseTheme,
          iconName: day.iconName,
          sortOrder: day.sortOrder,
        },
      });

      await prisma.eventAccessRule.upsert({
        where: { ruleKey: `external_access_${day.eventDate}` },
        update: {
          eventScheduleId: event.id,
        },
        create: {
          ruleKey: `external_access_${day.eventDate}`,
          eventScheduleId: event.id,
          allowExternalVisitors: day.isExternalAllowed,
          isLockedCriticalRule: true,
          lockReason: day.isExternalAllowed
            ? "Tech Gallery official external college visitor window (21–22 January 2027)."
            : "Official policy restricts this date to LJCCA students / authorized attendees only.",
        },
      });
    }

    // 2. Role Permissions Matrix
    const roles: AdminRole[] = ["SUPER_ADMIN", "EVENT_ADMIN", "CHECKIN_STAFF"];
    for (const role of roles) {
      for (const permissionKey of ROLE_PERMISSIONS[role]) {
        await prisma.staffPermission.upsert({
          where: {
            role_permissionKey: {
              role,
              permissionKey,
            },
          },
          update: { isGranted: true },
          create: {
            role,
            permissionKey,
            isGranted: true,
          },
        });
      }
    }

    // 3. Default System Settings
    const settingsSeed: Array<{
      key: string;
      value: string;
      category: string;
      description: string;
    }> = [
      {
        key: "event_location",
        value: DEFAULT_SETTINGS.eventLocation,
        category: "EVENT",
        description: "Official event venue shown on public site and visitor PDF tickets.",
      },
      {
        key: "contact_email",
        value: DEFAULT_SETTINGS.contactEmail,
        category: "CONTACT",
        description: "Organizer contact email shown in public footer.",
      },
      {
        key: "contact_phone",
        value: DEFAULT_SETTINGS.contactPhone,
        category: "CONTACT",
        description: "Organizer helpline phone shown in public footer.",
      },
      {
        key: "social_instagram",
        value: DEFAULT_SETTINGS.instagramUrl,
        category: "SOCIAL",
        description: "Official Instagram link.",
      },
      {
        key: "social_linkedin",
        value: DEFAULT_SETTINGS.linkedinUrl,
        category: "SOCIAL",
        description: "Official LinkedIn link.",
      },
      {
        key: "social_github",
        value: DEFAULT_SETTINGS.githubUrl,
        category: "SOCIAL",
        description: "Official GitHub organization link.",
      },
      {
        key: "social_website",
        value: DEFAULT_SETTINGS.websiteUrl,
        category: "SOCIAL",
        description: "Official institution / organizer website link.",
      },
      {
        key: "project_registration_open",
        value: "true",
        category: "EVENT",
        description: "Controls whether public project submissions are currently open.",
      },
      {
        key: "visitor_registration_open",
        value: "true",
        category: "EVENT",
        description: "Controls whether external visitor ticket registrations are open.",
      },
      {
        key: "tech_gallery_subtitle",
        value: DEFAULT_SETTINGS.techGallerySubtitle,
        category: "GALLERY",
        description: "Subtitle displayed in the Tech Gallery showcase section.",
      },
    ];

    for (const s of settingsSeed) {
      await prisma.systemSetting.upsert({
        where: { key: s.key },
        update: {
          description: s.description,
        },
        create: s,
      });
    }

    // Migrate old placeholder contact email if still present
    await prisma.systemSetting.updateMany({
      where: {
        key: "contact_email",
        value: "contact@tltechnologics.example",
      },
      data: {
        value: DEFAULT_SETTINGS.contactEmail,
      },
    });

    // 4. Database-level enforcement trigger preventing external visitor registration/ticket creation
    // for any date where event_schedules/event_access_rules does not explicitly allow external visitors.
    if (schema && schema !== "public") {
      await prisma.$executeRawUnsafe(`SET search_path TO "${schema}", public`);
    }
    await prisma.$executeRawUnsafe(`
      CREATE OR REPLACE FUNCTION enforce_external_visitor_date()
      RETURNS TRIGGER AS $$
      DECLARE
        v_allowed BOOLEAN;
        v_rule_allowed BOOLEAN;
      BEGIN
        SELECT "isExternalAllowed"
        INTO v_allowed
        FROM "EventSchedule"
        WHERE "eventDate" = NEW."preferredVisitDate";

        IF v_allowed IS DISTINCT FROM TRUE THEN
          RAISE EXCEPTION 'DB_ACCESS_RULE_VIOLATION: External visitors are not allowed on date %', NEW."preferredVisitDate"
            USING ERRCODE = 'check_violation';
        END IF;

        SELECT "allowExternalVisitors"
        INTO v_rule_allowed
        FROM "EventAccessRule"
        WHERE "ruleKey" = ('external_access_' || NEW."preferredVisitDate");

        IF v_rule_allowed IS DISTINCT FROM TRUE THEN
          RAISE EXCEPTION 'DB_ACCESS_RULE_VIOLATION: Access rule blocks external visitors on date %', NEW."preferredVisitDate"
            USING ERRCODE = 'check_violation';
        END IF;

        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);

    await prisma.$executeRawUnsafe(`
      DROP TRIGGER IF EXISTS trg_enforce_visitor_date ON "VisitorRegistration";
    `);
    await prisma.$executeRawUnsafe(`
      CREATE TRIGGER trg_enforce_visitor_date
      BEFORE INSERT OR UPDATE OF "preferredVisitDate" ON "VisitorRegistration"
      FOR EACH ROW
      EXECUTE FUNCTION enforce_external_visitor_date();
    `);

    await prisma.$executeRawUnsafe(`
      CREATE OR REPLACE FUNCTION enforce_ticket_visit_date()
      RETURNS TRIGGER AS $$
      DECLARE
        v_allowed BOOLEAN;
      BEGIN
        SELECT "isExternalAllowed"
        INTO v_allowed
        FROM "EventSchedule"
        WHERE "eventDate" = NEW."visitDate";

        IF v_allowed IS DISTINCT FROM TRUE THEN
          RAISE EXCEPTION 'DB_ACCESS_RULE_VIOLATION: Ticket generation prohibited for date %', NEW."visitDate"
            USING ERRCODE = 'check_violation';
        END IF;

        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);

    await prisma.$executeRawUnsafe(`
      DROP TRIGGER IF EXISTS trg_enforce_ticket_date ON "Ticket";
    `);
    await prisma.$executeRawUnsafe(`
      CREATE TRIGGER trg_enforce_ticket_date
      BEFORE INSERT OR UPDATE OF "visitDate" ON "Ticket"
      FOR EACH ROW
      EXECUTE FUNCTION enforce_ticket_visit_date();
    `);

    console.log("Seed completed successfully with database-level visitor access triggers.");
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
