import { defineArrayMember, defineField, defineType } from "sanity";

/**
 * A customer review shown on the website, copied from Google (or WhatsApp) by the team.
 * Ask the customer before using their photos.
 */
export default defineType({
  name: "review",
  title: "Review",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Customer name", type: "string", description: "As it appears on Google.", validation: (R) => R.required().max(60) }),
    defineField({ name: "trip", title: "Trip", type: "string", description: "e.g. Puri & Konark, 3 days", validation: (R) => R.max(80) }),
    defineField({ name: "rating", title: "Stars", type: "number", initialValue: 5, options: { list: [5, 4, 3, 2, 1], layout: "radio", direction: "horizontal" }, validation: (R) => R.required().min(1).max(5) }),
    defineField({ name: "date", title: "Review date", type: "date", options: { dateFormat: "MMMM YYYY" }, validation: (R) => R.required() }),
    defineField({ name: "text", title: "Review", type: "text", rows: 8, validation: (R) => R.required().max(3000) }),
    defineField({
      name: "photos",
      title: "Customer photos",
      description: "Up to 6. Only with the customer's permission.",
      type: "array",
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [defineField({ name: "alt", title: "What's in the photo", type: "string", description: "e.g. Family at Konark Sun Temple", validation: (R) => R.required().max(120) })],
        }),
      ],
      validation: (R) => R.max(6),
    }),
    defineField({ name: "googleUrl", title: "Link to this review on Google", type: "url", description: "Optional. Shows a 'See on Google' link." }),
    defineField({ name: "package", title: "Tour package", type: "reference", to: [{ type: "package" }], description: "Optional. The review also shows on that package's page." }),
    defineField({ name: "featured", title: "Show on homepage", type: "boolean", initialValue: false, description: "Pick your best 3." }),
  ],
  orderings: [{ title: "Newest first", name: "dateDesc", by: [{ field: "date", direction: "desc" }] }],
  preview: {
    select: { title: "name", trip: "trip", rating: "rating", featured: "featured", media: "photos.0" },
    prepare: ({ title, trip, rating, featured, media }) => ({
      title: `${title}${featured ? " · on homepage" : ""}`,
      subtitle: `${"★".repeat(rating ?? 0)}${trip ? ` · ${trip}` : ""}`,
      media,
    }),
  },
});
