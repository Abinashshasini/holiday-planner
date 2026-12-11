// Holiday Planner CRM — database schema (Drizzle, Postgres on Supabase).
// Changing this file? Run `npm run db:generate`, review the SQL in /drizzle, then `npm run db:migrate`.

import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  time,
  timestamp,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

// ─── Enums ────────────────────────────────────────────────────────────────

export const userRole = pgEnum("user_role", ["admin", "sales"]);

export const leadChannel = pgEnum("lead_channel", ["meta_form", "website_form", "whatsapp", "manual"]);

export const leadStatus = pgEnum("lead_status", [
  "new",
  "contacted",
  "qualified",
  "quotation_sent",
  "negotiation",
  "booked",
  "lost",
  "junk",
]);

export const activityType = pgEnum("activity_type", [
  "created",
  "note",
  "call",
  "whatsapp",
  "status",
  "assign",
  "follow_up",
  "answer",
  "duplicate",
  "import",
  "anonymise",
]);

export const clickType = pgEnum("click_type", ["whatsapp", "call", "whatsapp_popup_skip"]);

/** question = ask and record an answer; section = what to say; task = something to do (tick box, optional sub-ticks). */
export const playbookItemKind = pgEnum("playbook_item_kind", ["question", "section", "task"]);

export const answerType = pgEnum("answer_type", ["text", "choice", "number", "date", "time"]);

/** What the customer wants: a tour package, or just a car (cab) from one place to another. */
export const leadService = pgEnum("lead_service", ["package", "cab"]);

// Fields a playbook answer can fill in on the lead.
export const LEAD_ANSWER_FIELDS = [
  "package_name",
  "drop_city",
  "pickup_time",
  "trip_days",
  "trip_type",
  "travel_month",
  "preferred_date",
  "adults",
  "children",
  "group_size",
  "budget",
  "hotel_category",
  "pickup_city",
] as const;
export type LeadAnswerField = (typeof LEAD_ANSWER_FIELDS)[number];

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

// ─── Team ─────────────────────────────────────────────────────────────────

/** One row per team member. `id` is the Supabase Auth user id (FK to auth.users added in migration 0001). */
export const profiles = pgTable(
  "profiles",
  {
    id: uuid("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    role: userRole("role").notNull().default("sales"),
    active: boolean("active").notNull().default(true),
    inRotation: boolean("in_rotation").notNull().default(true),
    telegramChatId: text("telegram_chat_id"),
    // True after the admin sets a temporary password; the user must choose their own at next login.
    mustChangePassword: boolean("must_change_password").notNull().default(false),
    lastAssignedAt: timestamp("last_assigned_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [uniqueIndex("profiles_email_key").on(sql`lower(${t.email})`)],
);

// ─── Leads ────────────────────────────────────────────────────────────────

export const leads = pgTable(
  "leads",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    refCode: text("ref_code").notNull(),
    service: leadService("service").notNull().default("package"),
    channel: leadChannel("channel").notNull(),
    foundVia: text("found_via"),

    name: text("name").notNull(),
    phoneE164: text("phone_e164").notNull(),
    email: text("email"),

    packageName: text("package_name"),
    packageSlug: text("package_slug"),
    tripType: text("trip_type"),
    groupSize: text("group_size"), // free text, e.g. from a Meta form answer
    adults: smallint("adults"),
    children: smallint("children"),
    travelMonth: text("travel_month"),
    preferredDate: date("preferred_date"),
    budget: text("budget"),
    hotelCategory: text("hotel_category"),
    pickupCity: text("pickup_city"), // arrival / pickup place
    dropCity: text("drop_city"), // car rental: where to
    pickupTime: text("pickup_time"), // car rental: HH:MM (IST)
    tripDays: smallint("trip_days"), // car rental: how many days the car is needed
    message: text("message"),
    formAnswers: jsonb("form_answers").$type<Record<string, string>>().notNull().default({}),

    status: leadStatus("status").notNull().default("new"),
    assignedTo: uuid("assigned_to").references(() => profiles.id, { onDelete: "set null" }),
    nextFollowUpAt: timestamp("next_follow_up_at", { withTimezone: true }),
    firstContactedAt: timestamp("first_contacted_at", { withTimezone: true }),
    lastContactedAt: timestamp("last_contacted_at", { withTimezone: true }),
    lostReason: text("lost_reason"),
    junkReason: text("junk_reason"),
    bookingValue: integer("booking_value"), // whole rupees
    travelDate: date("travel_date"),

    duplicateOf: uuid("duplicate_of").references((): AnyPgColumn => leads.id, { onDelete: "set null" }),
    chatReceived: boolean("chat_received").notNull().default(false),
    consentAt: timestamp("consent_at", { withTimezone: true }),
    anonymisedAt: timestamp("anonymised_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("leads_ref_code_key").on(t.refCode),
    index("leads_phone_created_idx").on(t.phoneE164, t.createdAt),
    index("leads_assigned_status_idx").on(t.assignedTo, t.status),
    index("leads_follow_up_idx").on(t.nextFollowUpAt),
    index("leads_status_created_idx").on(t.status, t.createdAt),
    index("leads_created_idx").on(t.createdAt),
    check("leads_trip_days_check", sql`${t.tripDays} is null or ${t.tripDays} between 1 and 365`),
    check("leads_travellers_check", sql`(${t.adults} is null or ${t.adults} between 0 and 500) and (${t.children} is null or ${t.children} between 0 and 500)`),
    check("leads_booking_value_check", sql`${t.bookingValue} is null or ${t.bookingValue} >= 0`),
    check("leads_lost_reason_check", sql`${t.status} <> 'lost' or ${t.lostReason} is not null`),
    check("leads_junk_reason_check", sql`${t.status} <> 'junk' or ${t.junkReason} is not null`),
    check("leads_booked_check", sql`${t.status} <> 'booked' or (${t.bookingValue} is not null and ${t.travelDate} is not null)`),
  ],
);

/** Where a lead came from: website UTMs / click ids, or Meta lead-form ids. One row per lead. */
export const leadAttribution = pgTable(
  "lead_attribution",
  {
    leadId: uuid("lead_id")
      .primaryKey()
      .references(() => leads.id, { onDelete: "cascade" }),
    utmSource: text("utm_source"),
    utmMedium: text("utm_medium"),
    utmCampaign: text("utm_campaign"),
    utmTerm: text("utm_term"),
    utmContent: text("utm_content"),
    gclid: text("gclid"),
    fbclid: text("fbclid"),
    fbp: text("fbp"),
    fbc: text("fbc"),
    landingPage: text("landing_page"),
    referrer: text("referrer"),
    firstTouch: jsonb("first_touch").$type<Record<string, string>>(),
    metaLeadId: text("meta_lead_id"),
    metaFormId: text("meta_form_id"),
    metaAdId: text("meta_ad_id"),
    metaAdsetId: text("meta_adset_id"),
    metaCampaignId: text("meta_campaign_id"),
    metaCampaignName: text("meta_campaign_name"),
    metaAdName: text("meta_ad_name"),
    eventId: text("event_id"),
    ipHash: text("ip_hash"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    // Makes the Meta webhook idempotent: the same Meta lead can only be stored once.
    uniqueIndex("lead_attribution_meta_lead_id_key").on(t.metaLeadId).where(sql`${t.metaLeadId} is not null`),
    index("lead_attribution_campaign_idx").on(t.utmCampaign),
    index("lead_attribution_meta_campaign_idx").on(t.metaCampaignName),
  ],
);

/** Timeline and audit trail: every note, call, status change and assignment. */
export const leadActivity = pgTable(
  "lead_activity",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leadId: uuid("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    actorId: uuid("actor_id").references(() => profiles.id, { onDelete: "set null" }), // null = system
    type: activityType("type").notNull(),
    body: text("body").notNull().default(""),
    meta: jsonb("meta").$type<Record<string, unknown>>(),
    fromStatus: leadStatus("from_status"),
    toStatus: leadStatus("to_status"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("lead_activity_lead_created_idx").on(t.leadId, t.createdAt)],
);

/** WhatsApp / call button clicks where we didn't get a phone number. */
export const clickEvents = pgTable(
  "click_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    type: clickType("type").notNull(),
    page: text("page"),
    packageSlug: text("package_slug"),
    attribution: jsonb("attribution").$type<Record<string, string>>(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("click_events_created_idx").on(t.createdAt)],
);

// ─── Sales playbooks ──────────────────────────────────────────────────────

export type PlaybookConditions = {
  channels: (typeof leadChannel.enumValues)[number][];
  statuses: (typeof leadStatus.enumValues)[number][];
  tripTypes: string[];
  /** Tour package / car rental; missing or empty = any. */
  services?: (typeof leadService.enumValues)[number][];
};

export const playbooks = pgTable("playbooks", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  conditions: jsonb("conditions").$type<PlaybookConditions>().notNull().default({ channels: [], statuses: [], tripTypes: [] }),
  position: integer("position").notNull().default(0),
  active: boolean("active").notNull().default(true),
  updatedBy: uuid("updated_by").references(() => profiles.id, { onDelete: "set null" }),
  ...timestamps,
});

// Call-guide languages: English lives in the main columns, the others in `i18n`.
export { GUIDE_LANGUAGES, type GuideLanguage, type PlaybookItemI18n, type PlaybookItemText } from "../playbooks/languages";
import type { PlaybookItemI18n } from "../playbooks/languages";

export const playbookItems = pgTable(
  "playbook_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    playbookId: uuid("playbook_id")
      .notNull()
      .references(() => playbooks.id, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
    kind: playbookItemKind("kind").notNull(),
    text: text("text").notNull(),
    tip: text("tip"),
    answerType: answerType("answer_type"),
    options: jsonb("options").$type<string[]>(),
    i18n: jsonb("i18n").$type<PlaybookItemI18n>().notNull().default({}),
    mapsTo: text("maps_to").$type<LeadAnswerField>(),
    requiredForStatus: leadStatus("required_for_status"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("playbook_items_playbook_position_idx").on(t.playbookId, t.position)],
);

export const leadAnswers = pgTable(
  "lead_answers",
  {
    leadId: uuid("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    itemId: uuid("item_id")
      .notNull()
      .references(() => playbookItems.id, { onDelete: "cascade" }),
    value: text("value").notNull(),
    answeredBy: uuid("answered_by").references(() => profiles.id, { onDelete: "set null" }),
    answeredAt: timestamp("answered_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.leadId, t.itemId] })],
);

// ─── Settings and counters ────────────────────────────────────────────────

/** Single row (id = 1). Site contact details (phone, WhatsApp, address) live in Sanity, not here. */
export const crmSettings = pgTable(
  "crm_settings",
  {
    id: smallint("id").primaryKey().default(1),
    businessHoursStart: time("business_hours_start").notNull().default("09:00"),
    businessHoursEnd: time("business_hours_end").notNull().default("21:00"),
    newLeadCap: integer("new_lead_cap").notNull().default(5),
    lostReasons: jsonb("lost_reasons").$type<string[]>().notNull().default([]),
    junkReasons: jsonb("junk_reasons").$type<string[]>().notNull().default([]),
    whatsappTemplate: text("whatsapp_template").notNull().default(""),
    telegramGroupChatId: text("telegram_group_chat_id"),
    updatedBy: uuid("updated_by").references(() => profiles.id, { onDelete: "set null" }),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [check("crm_settings_single_row", sql`${t.id} = 1`), check("crm_settings_cap_check", sql`${t.newLeadCap} between 1 and 100`)],
);

/** Monthly counter behind ref codes like HP-2612-0042. */
export const refCounters = pgTable("ref_counters", {
  month: text("month").primaryKey(), // YYMM
  last: integer("last").notNull().default(0),
});

// ─── Row types ────────────────────────────────────────────────────────────

export type Profile = typeof profiles.$inferSelect;
export type Lead = typeof leads.$inferSelect;
export type NewLead = typeof leads.$inferInsert;
export type LeadAttribution = typeof leadAttribution.$inferSelect;
export type LeadActivity = typeof leadActivity.$inferSelect;
export type Playbook = typeof playbooks.$inferSelect;
export type PlaybookItem = typeof playbookItems.$inferSelect;
export type CrmSettings = typeof crmSettings.$inferSelect;
export type LeadService = (typeof leadService.enumValues)[number];
export type LeadStatus = (typeof leadStatus.enumValues)[number];
export type LeadChannel = (typeof leadChannel.enumValues)[number];
