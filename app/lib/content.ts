import { z } from "zod";
import * as editorial from "./editorial";
import { projects, expertise, expertiseMedia, faqs } from "../components/data";
import { DESIGN_SERVICES } from "../components/designStudioData";
import { stages } from "./stages";
import { SITE } from "./site";

const text = z.string().trim().min(1).max(200);
const body = z.string().trim().min(1).max(3000);
const empty = z.literal("");
const image = editorial.image;
const title = z.strictObject({ title: text });
const section = title.extend({ body });
const intro = section.extend({ eyebrow: text });
const project = section.omit({ body: true }).extend({
  id: z.string().uuid(),
  published: z.boolean(),
  image,
  category: z.enum(["design", "production", "logistics"]),
  meta: text,
  moq: text,
  gsm: text,
  qc: text,
  freight: text,
  summary: body,
});

export const contentSchema = z.strictObject({
  projects: z.array(project).max(250).refine(
    (items) => new Set(items.map((item) => item.id)).size === items.length,
    "Duplicate showcase ID",
  ),
  brands: editorial.brands,
  overviewServices: editorial.overviewServices,
  home: z.strictObject({
    navigation: editorial.navigation.default(() => editorial.navigation.parse({})),
    hero: intro.extend({ poster: image, video: z.enum(["/hero-720.mp4", "/DEZININ-WEB-HERO.mp4", ""]).default("/hero-720.mp4"), journeyButton: text, showcaseButton: text }),
    experience: intro.extend({ badge: image.default("/favicon.svg") }),
    estimator: section.extend({ eyebrow: text.default("Run Planner"), quoteButton: text.default("Lock Estimate & Start Quote") }),
    faq: title.extend({ eyebrow: text.default("Friction Points") }),
    contact: section.extend({ ...editorial.contact, email: z.string().email().max(200), formTitle: text }),
    footer: z.strictObject({ body, ...editorial.footer }),
    overview: section.extend({ eyebrow: text.default("About Dojo"), hub: text.default("Bangladesh"), standard: text.default("AQL 2.5 QC"), scope: text.default("Design to delivery"), servicesTitle: text.default("Apparel services"), faqTitle: text.default("Common production questions") }),
  }),
  stages: z.array(z.strictObject({
    id: text, tag: text, title: text, body: body.or(empty), image: image.or(empty),
    alt: text.or(empty), lede: text.or(empty), sectionTitle: text.or(empty), sectionBody: body.or(empty),
  })).length(stages.length).refine((items) => items.every((item, i) => {
    if (item.id !== stages[i].id) return false;
    if (item.id === "design-innovation") return !item.image && !item.body && !item.alt;
    if (item.id === "ready-to-ship" && !(item.lede && item.sectionTitle && item.sectionBody)) return false;
    return item.body && item.image && item.alt;
  }), "Invalid Journey stage"),
  services: z.array(z.strictObject({
    mode: z.enum(["techpack", "bom", "sampling", "development", "presentation"]),
    label: text, blurb: body, image, alt: text,
  })).length(DESIGN_SERVICES.length).refine(
    (items) => items.every((item, i) => item.mode === DESIGN_SERVICES[i].mode),
  ),
  faqs: z.array(section).max(100),
  showcase: intro.extend({ ...editorial.showcase, projectsTitle: text, expertiseTitle: text }),
  expertise: z.array(section.extend({
    id: text, label: text, bullet: text, image,
  })).length(expertise.length).refine((items) => items.every((item, i) => item.id === expertise[i].id)),
});

export type SiteContent = z.infer<typeof contentSchema>;

export const defaultContent = contentSchema.parse({
  projects: projects.map((item, i) => ({
    ...item, id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`, published: true,
  })),
  home: {
    hero: {
      title: "Apparel Design and Sourcing from Bangladesh",
      eyebrow: "APPAREL DESIGN AND SOURCING FROM BANGLADESH",
      body: "From the first sketch to a finished shipment, our Bangladesh-based team helps clothing brands develop apparel. We prepare tech packs, create 3D garment samples, coordinate factory production, check quality and arrange shipping.",
      poster: "/hero-poster.jpg",
      journeyButton: "Start The Journey",
      showcaseButton: "Product Showcase",
    },
    experience: {
      title: "Experienced With Apparel Brands Worldwide",
      eyebrow: "Dojo Design & Sourcing Network",
      body: "Our team has worked with emerging streetwear labels, established apparel brands, and international retailers across design, product development, sourcing, and production.",
    },
    estimator: {
      title: "Estimate Your Production Run",
      body: "Choose a garment type, order quantity and shipping method to see an estimated timeline from tech pack to warehouse arrival.",
    },
    faq: { title: "What's holding your product back from where it should be?" },
    contact: {
      title: "Turn your vision into shipped apparel.",
      email: SITE.email,
      body: "Design · Factory · Truck · Global Freight",
      formTitle: "Let's Discuss.",
    },
    footer: { body: "Apparel design, tech packs, factory production and shipping support for clothing brands working with suppliers in Bangladesh." },
    overview: {
      title: "Apparel Development for Clothing Brands",
      body: `${SITE.description} Our team is based in ${SITE.foundingLocation} and works with clothing brands and retailers worldwide. We coordinate product development, sourcing, production checks and delivery through one team.`,
    },
  },
  stages: stages.map((item) => ({
    body: "", image: "", alt: "", lede: "", sectionTitle: "", sectionBody: "", ...item,
  })),
  services: [...DESIGN_SERVICES],
  faqs: faqs.map(({ title, body }) => ({ title, body })),
  showcase: {
    title: "Apparel Production Capabilities",
    eyebrow: "Product Showcase & Capabilities",
    body: "Explore examples of apparel design, 3D sampling, factory production, quality checks and shipping. Use the filters to find work by production stage.",
    projectsTitle: "Selected Builds",
    expertiseTitle: "Areas of Expertise",
  },
  expertise: expertise.map((item, i) => ({ ...item, image: expertiseMedia[i] })),
});
