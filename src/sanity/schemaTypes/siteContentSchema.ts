import { defineArrayMember, defineField, defineType } from "sanity";

/**
 * One document with the website text the team changes most often: car rates, reviews, FAQs and the
 * Google rating. The website falls back to the built-in text for any list left empty.
 */
export default defineType({
  name: "siteContent",
  title: "Website content",
  type: "document",
  fields: [
    defineField({
      name: "carRates",
      title: "Car rates (car with driver)",
      description: "Shown on the homepage and the Car rental page. Whole rupees, no commas.",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "carRate",
          fields: [
            defineField({ name: "name", title: "Car", type: "string", validation: (R) => R.required() }),
            defineField({ name: "seats", title: "Guests", type: "number", validation: (R) => R.required().integer().min(1).max(60) }),
            defineField({ name: "day8", title: "8 hrs / 80 km (₹)", type: "number", validation: (R) => R.required().integer().min(0) }),
            defineField({ name: "day12", title: "12 hrs / 120 km (₹)", type: "number", validation: (R) => R.required().integer().min(0) }),
            defineField({ name: "extraKm", title: "Extra km (₹)", type: "number", validation: (R) => R.required().integer().min(0) }),
            defineField({ name: "extraHr", title: "Extra hour (₹)", type: "number", validation: (R) => R.required().integer().min(0) }),
            defineField({ name: "night", title: "Night charge (₹)", type: "number", validation: (R) => R.required().integer().min(0) }),
          ],
          preview: { select: { title: "name", day8: "day8" }, prepare: ({ title, day8 }) => ({ title, subtitle: day8 != null ? `₹${day8} for 8 hrs` : "" }) },
        }),
      ],
    }),
    defineField({
      name: "reviews",
      title: "Reviews shown on the site",
      description: "Copy real reviews from Google with the person's name as it appears there.",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "review",
          fields: [
            defineField({ name: "name", title: "Name", type: "string", validation: (R) => R.required() }),
            defineField({ name: "trip", title: "Trip", type: "string", description: "e.g. Puri & Konark, 3 days" }),
            defineField({ name: "text", title: "Review", type: "text", rows: 4, validation: (R) => R.required().max(400) }),
          ],
          preview: { select: { title: "name", subtitle: "trip" } },
        }),
      ],
    }),
    defineField({
      name: "googleRating",
      title: "Google rating",
      type: "object",
      fields: [
        defineField({ name: "value", title: "Rating", type: "number", validation: (R) => R.min(1).max(5) }),
        defineField({ name: "count", title: "Number of reviews", type: "number", validation: (R) => R.integer().min(0) }),
        defineField({ name: "url", title: "Link to the Google reviews", type: "url" }),
      ],
    }),
    defineField({
      name: "faqs",
      title: "Questions and answers (homepage)",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "faq",
          fields: [
            defineField({ name: "q", title: "Question", type: "string", validation: (R) => R.required() }),
            defineField({ name: "a", title: "Answer", type: "text", rows: 3, validation: (R) => R.required() }),
          ],
          preview: { select: { title: "q" } },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Website content" }) },
});
