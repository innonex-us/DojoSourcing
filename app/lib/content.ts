import { z } from "zod";
import { projects, expertise, expertiseMedia, faqs } from "../components/data";
import { DESIGN_SERVICES } from "../components/designStudioData";
import { stages } from "./stages";
import { SITE } from "./site";

const text = z.string().trim().min(1).max(200);
const body = z.string().trim().min(1).max(3000);
const empty = z.literal("");
const stockImages = new Set([
  "/hero-poster.jpg",
  ...projects.map((item) => item.image),
  ...expertiseMedia,
  ...DESIGN_SERVICES.map((item) => item.image),
  ...stages.flatMap((item) => "image" in item ? [item.image] : []),
]);
const image = z.string().refine(
  (path) => stockImages.has(path) || /^\/api\/media\/[a-f0-9-]{36}$/.test(path),
  "Select an existing image or upload a new one.",
);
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
  home: z.strictObject({
    hero: intro.extend({ poster: image, journeyButton: text, showcaseButton: text }),
    experience: intro,
    estimator: section,
    faq: title,
    contact: section.extend({ email: z.string().email().max(200), formTitle: text }),
    footer: z.strictObject({ body }),
    overview: section,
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
  showcase: intro.extend({ projectsTitle: text, expertiseTitle: text }),
  expertise: z.array(section.extend({
    id: text, label: text, bullet: text, image,
  })).length(expertise.length).refine((items) => items.every((item, i) => item.id === expertise[i].id)),
});

export type SiteContent = z.infer<typeof contentSchema>;

export const defaultContent: SiteContent = {
  projects: projects.map((item, i) => ({
    ...item, id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`, published: true,
  })),
  home: {
    hero: {
      title: "Your End-to-End Apparel Partner",
      eyebrow: "DOJO DESIGN & SOURCING · BANGLADESH · GLOBAL APPAREL SOLUTION",
      body: "DOJO turns your apparel brief into garment concepts, CAD flats, and production-ready tech packs with measurement specs, BOMs, and construction details. We develop prints, garment graphics, and branding artwork, create 3D samples to visualize silhouettes, fabrics, and colorways, and present your collection through line sheets and buyer-ready decks.",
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
      body: "Configure garment type, batch quantity, and freight mode to preview your end-to-end timeline from tech pack to warehouse arrival.",
    },
    faq: { title: "What's holding your product back from where it should be?" },
    contact: {
      title: "Turn your vision into shipped apparel.",
      email: SITE.email,
      body: "Design · Factory · Truck · Global Freight",
      formTitle: "Let's Discuss.",
    },
    footer: { body: "End-to-end apparel sourcing and global logistics for clothing brands — from 3D garment design and tech packs to factory production, cargo trucking, and ocean freight." },
    overview: {
      title: SITE.name,
      body: `${SITE.description} Based in ${SITE.foundingLocation}, we partner with clothing brands and retailers worldwide — uniting design, product development, sourcing, production follow-up, quality assurance, and factory-to-warehouse logistics under one accountable team.`,
    },
  },
  stages: stages.map((item) => ({
    body: "", image: "", alt: "", lede: "", sectionTitle: "", sectionBody: "", ...item,
  })),
  services: [...DESIGN_SERVICES],
  faqs: faqs.map(({ title, body }) => ({ title, body })),
  showcase: {
    title: "Garments, Factories & Global Freight.",
    eyebrow: "Product Showcase & Capabilities",
    body: "Browse finished builds, filter by production stage, and explore our five integrated apparel capabilities from tech pack to port delivery.",
    projectsTitle: "Selected Builds",
    expertiseTitle: "Areas of Expertise",
  },
  expertise: expertise.map((item, i) => ({ ...item, image: expertiseMedia[i] })),
};
