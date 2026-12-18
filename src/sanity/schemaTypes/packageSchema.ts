import { defineType, defineField, defineArrayMember } from "sanity";

const MONTHS = [
  { title: "Jan", value: 1 },
  { title: "Feb", value: 2 },
  { title: "Mar", value: 3 },
  { title: "Apr", value: 4 },
  { title: "May", value: 5 },
  { title: "Jun", value: 6 },
  { title: "Jul", value: 7 },
  { title: "Aug", value: 8 },
  { title: "Sep", value: 9 },
  { title: "Oct", value: 10 },
  { title: "Nov", value: 11 },
  { title: "Dec", value: 12 },
];


export default defineType({
  name: "package",
  title: "Tour Package",
  type: "document",
  groups: [
    { name: "basics", title: "Basics", default: true },
    { name: "pricing", title: "Price" },
    { name: "season", title: "Season" },
    { name: "trip", title: "Trip plan" },
    { name: "stay", title: "Stay & travel" },
    { name: "who", title: "Who it suits" },
    { name: "photos", title: "Photos" },
    { name: "faqs", title: "FAQs & policies" },
  ],
  fields: [
    defineField({
      name: "title",
      group: "basics",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      group: "basics",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "image",
      group: "photos",
      title: "Image",
      type: "image",
      options: { hotspot: true },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "coverImage",
      group: "photos",
      title: "Cover Image",
      type: "image",
      options: { hotspot: true },
      description:
        "Hero/banner image shown at the top of the package detail page",
    }),
    defineField({
      name: "location",
      group: "basics",
      title: "Location",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "duration",
      group: "basics",
      title: "Duration",
      type: "string",
      description: 'e.g. "3 Nights / 4 Days"',
      validation: (Rule) => Rule.required(),
    }),

    // ── Pricing ────────────────────────────────────────────────
    defineField({
      name: "originalPrice",
      group: "pricing",
      title: "Original Price (₹)",
      type: "number",
      description: "Full price before any discount",
      validation: (Rule) =>
        Rule.required().positive().error("Must be a positive number"),
    }),
    defineField({
      name: "discountedPrice",
      group: "pricing",
      title: "Discounted Price (₹)",
      type: "number",
      description: "The sale price shown to customers",
      validation: (Rule) =>
        Rule.required()
          .positive()
          .error("Must be a positive number")
          .custom((discountedPrice, context) => {
            const original = context.document?.originalPrice as number;
            if (original && (discountedPrice as number) >= original)
              return "Discounted price must be less than the original price";
            return true;
          }),
    }),
    defineField({
      name: "priceUnit",
      group: "pricing",
      title: "Price is",
      type: "string",
      description: "What the price above covers. Shown next to the price, e.g. \"₹1,999 per car\".",
      options: {
        list: [
          { title: "Per person", value: "per person" },
          { title: "Per car", value: "per car" },
          { title: "Per group", value: "per group" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "per person",
    }),
    defineField({
      name: "isOnSale",
      group: "pricing",
      title: "On Sale",
      type: "boolean",
      description: "Show a sale badge and strike-through the original price",
      initialValue: false,
    }),
    // ──────────────────────────────────────────────────────────

    defineField({
      name: "category",
      group: "basics",
      title: "Category",
      type: "string",
      options: {
        list: [
          { title: "Heritage", value: "heritage" },
          { title: "Beach", value: "beach" },
          { title: "Nature", value: "nature" },
          { title: "Tribal", value: "tribal" },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "highlights",
      group: "trip",
      title: "Highlights",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      description: 'Key attractions (e.g. "Konark Sun Temple")',
    }),
    defineField({
      name: "overview",
      group: "trip",
      title: "Overview",
      type: "text",
      rows: 4,
    }),
    defineField({
      name: "included",
      group: "trip",
      title: "What is Included",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "excluded",
      group: "trip",
      title: "What is Excluded",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "itinerary",
      group: "trip",
      title: "Itinerary",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "itineraryDay",
          title: "Day",
          fields: [
            defineField({ name: "day", title: "Day Number", type: "number" }),
            defineField({ name: "title", title: "Day Title", type: "string" }),
            defineField({
              name: "description",
              title: "Description",
              type: "text",
              rows: 3,
            }),
          ],
          preview: {
            select: { title: "title", subtitle: "day" },
            prepare(selection) {
              return { title: `Day ${selection.subtitle}: ${selection.title}` };
            },
          },
        }),
      ],
    }),

    // ── Season ────────────────────────────────────────────────
    defineField({
      name: "availableMonths",
      title: "Show on the website in these months",
      group: "season",
      type: "array",
      of: [defineArrayMember({ type: "number" })],
      options: { list: MONTHS, layout: "grid" },
      description:
        "Leave empty to show it all year. Outside these months the package is hidden from lists and the homepage; its own page stays open and says when it runs next (so Google keeps it).",
    }),
    defineField({
      name: "seasonTags",
      title: "Season tags",
      group: "season",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: {
        list: [
          { title: "Winter (Oct–Feb)", value: "winter" },
          { title: "Summer (Mar–Jun)", value: "summer" },
          { title: "Monsoon (Jul–Sep)", value: "monsoon" },
          { title: "Festival", value: "festival" },
          { title: "Pilgrimage", value: "pilgrimage" },
          { title: "Weekend getaway", value: "weekend" },
        ],
      },
      description: "Used as filters on the Tour packages page.",
    }),
    defineField({
      name: "bestTime",
      title: "Best time to go",
      group: "season",
      type: "string",
      description: 'Shown on the package page, e.g. "October to February" or "During Rath Yatra (June–July)".',
    }),
    defineField({
      name: "seasonalPrices",
      title: "Seasonal prices",
      group: "pricing",
      type: "array",
      description:
        "Optional. In these months the website shows this price instead of the main one (e.g. higher in Dec–Jan peak, lower in monsoon).",
      of: [
        defineArrayMember({
          type: "object",
          name: "seasonalPrice",
          fields: [
            defineField({ name: "label", title: "Name", type: "string", description: 'e.g. "Peak season" or "Monsoon offer"', validation: (Rule) => Rule.required() }),
            defineField({
              name: "months",
              title: "Months",
              type: "array",
              of: [defineArrayMember({ type: "number" })],
              options: { list: MONTHS, layout: "grid" },
              validation: (Rule) => Rule.required().min(1),
            }),
            defineField({ name: "price", title: "Price (₹)", type: "number", validation: (Rule) => Rule.required().positive() }),
          ],
          preview: {
            select: { title: "label", price: "price", months: "months" },
            prepare({ title, price, months }) {
              const names = ((months as number[] | undefined) ?? []).map((m) => MONTHS[m - 1]?.title).join(", ");
              return { title: `${title} · ₹${(price as number | undefined)?.toLocaleString("en-IN") ?? "?"}`, subtitle: names };
            },
          },
        }),
      ],
    }),

    // ── Stay & travel ─────────────────────────────────────────
    defineField({
      name: "hotels",
      title: "Hotels",
      group: "stay",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "hotelStay",
          fields: [
            defineField({ name: "nights", title: "Nights", type: "string", description: 'e.g. "Night 1–2"' }),
            defineField({ name: "place", title: "Place", type: "string", description: 'e.g. "Puri"', validation: (Rule) => Rule.required() }),
            defineField({ name: "hotel", title: "Hotel name", type: "string", description: 'Add "or similar" if it can change.' }),
            defineField({
              name: "level",
              title: "Level",
              type: "string",
              options: { list: ["Budget", "3 star", "4 star", "5 star", "Homestay", "Resort", "Eco camp / tents"] },
            }),
          ],
          preview: {
            select: { place: "place", hotel: "hotel", nights: "nights", level: "level" },
            prepare({ place, hotel, nights, level }) {
              return { title: `${place}${hotel ? ` · ${hotel}` : ""}`, subtitle: [nights, level].filter(Boolean).join(" · ") };
            },
          },
        }),
      ],
    }),
    defineField({
      name: "mealPlan",
      title: "Meals",
      group: "stay",
      type: "string",
      options: {
        list: [
          { title: "No meals", value: "none" },
          { title: "Breakfast", value: "breakfast" },
          { title: "Breakfast and dinner", value: "breakfast-dinner" },
          { title: "All meals", value: "all" },
        ],
        layout: "radio",
      },
    }),
    defineField({ name: "vehicle", title: "Car", group: "stay", type: "string", description: 'e.g. "AC Swift Dzire (up to 4) or Innova (up to 6)"' }),
    defineField({ name: "pickup", title: "Pick-up", group: "stay", type: "string", description: 'e.g. "Bhubaneswar airport or railway station"' }),
    defineField({ name: "drop", title: "Drop", group: "stay", type: "string", description: "Leave empty if the same as pick-up." }),

    // ── Who it suits ──────────────────────────────────────────
    defineField({
      name: "goodFor",
      title: "Good for",
      group: "who",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: { list: ["Families", "Couples", "Pilgrims", "Seniors", "Friends", "Solo travellers", "School groups"] },
    }),
    defineField({ name: "groupMin", title: "Smallest group", group: "who", type: "number", validation: (Rule) => Rule.integer().min(1) }),
    defineField({ name: "groupMax", title: "Largest group", group: "who", type: "number", validation: (Rule) => Rule.integer().min(1) }),
    defineField({
      name: "pace",
      title: "Pace",
      group: "who",
      type: "string",
      options: {
        list: [
          { title: "Relaxed: short drives, free time", value: "relaxed" },
          { title: "Moderate: some long days", value: "moderate" },
          { title: "Packed: lots in a short time", value: "packed" },
        ],
        layout: "radio",
      },
    }),

    // ── Photos ────────────────────────────────────────────────
    defineField({
      name: "gallery",
      title: "More photos",
      group: "photos",
      type: "array",
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [defineField({ name: "alt", title: "What is in the photo", type: "string", description: 'e.g. "Sunrise at Chandrabhaga beach"' })],
        }),
      ],
      options: { layout: "grid" },
    }),

    // ── FAQs & policies ───────────────────────────────────────
    defineField({
      name: "faqs",
      title: "Questions about this trip",
      group: "faqs",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "packageFaq",
          fields: [
            defineField({ name: "q", title: "Question", type: "string", validation: (Rule) => Rule.required() }),
            defineField({ name: "a", title: "Answer", type: "text", rows: 3, validation: (Rule) => Rule.required() }),
          ],
          preview: { select: { title: "q", subtitle: "a" } },
        }),
      ],
    }),
    defineField({
      name: "thingsToCarry",
      title: "Things to carry",
      group: "faqs",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "paymentTerms",
      title: "Payment terms",
      group: "faqs",
      type: "text",
      rows: 3,
      description: "Leave empty to use the standard: 10% to confirm, the rest before the trip starts.",
    }),
    defineField({
      name: "cancellationPolicy",
      title: "Cancellation policy",
      group: "faqs",
      type: "text",
      rows: 4,
      description: "Leave empty to link to the general Terms page.",
    }),
    defineField({
      name: "order",
      group: "basics",
      title: "Display Order",
      type: "number",
      description: "Lower numbers appear first",
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "location",
      isOnSale: "isOnSale",
      originalPrice: "originalPrice",
      discountedPrice: "discountedPrice",
      months: "availableMonths",
    },
    prepare({ title, subtitle, isOnSale, originalPrice, discountedPrice, months }) {
      const price = `₹${discountedPrice?.toLocaleString("en-IN")} (was ₹${originalPrice?.toLocaleString("en-IN")})`;
      const saleTag = isOnSale ? " 🏷️ Sale" : "";
      const list = (months as number[] | undefined) ?? [];
      const season = list.length ? ` · ${list.map((m) => MONTHS[m - 1]?.title).join(", ")} only` : "";
      return {
        title: `${title}${saleTag}`,
        subtitle: [subtitle, price].filter(Boolean).join(" · ") + season,
      };
    },
  },
  orderings: [
    {
      title: "Display Order",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
});
