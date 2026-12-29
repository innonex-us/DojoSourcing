import { z } from "zod";
import { SERVICES } from "./site";

export const stockImages = [
  "/logo.svg", "/favicon.svg", "/hero-poster.jpg",
  "/images/apparel-outerwear.jpg", "/images/apparel-atelier.jpg",
  "/images/apparel-factory.jpg", "/images/apparel-cartons.jpg",
  "/images/apparel-truck.jpg", "/images/apparel-ship.jpg",
  "/images/design-innovation-studio.png",
  "/images/hero-card-1.jpg", "/images/hero-card-2.jpg",
  "/images/hero-card-3.jpg", "/images/hero-card-4.jpg",
  "/images/journey/tech-packs.webp", "/images/journey/graphics.webp",
  "/images/journey/3d.webp", "/images/journey/development.webp",
  "/images/journey/presentation.webp", "/images/journey/production.webp",
  "/images/journey/quality.webp", "/images/journey/about-dojo.webp",
];

export const videos = ["/hero-720.mp4", "/DEZININ-WEB-HERO.mp4"];
export const image = z.string().refine(
  (path) => stockImages.includes(path) || /^\/api\/media\/[a-f0-9-]{36}$/.test(path),
  "Select an existing image or upload a new one.",
);

const copy = (value: string) => z.string().trim().min(1).max(200).default(value);
const social = z.union([z.literal(""), z.string().max(500).url().startsWith("https://")]).default("");

export const navigation = z.strictObject({
  logo: image.default("/logo.svg"),
  homeLink: copy("Home"),
  showcaseLink: copy("Showcase"),
  contactLink: copy("Let's discuss"),
  sourcing: copy("Sourcing"),
  design: copy("Design & Innovation"),
  production: copy("Production"),
  quality: copy("Quality Assurance"),
  shipping: copy("Ready to Ship"),
  about: copy("About Dojo"),
  estimateButton: copy("Estimate Your Run"),
  showcaseButton: copy("Product Showcase"),
  scrollText: copy("Scroll or select a stage to explore"),
});

export const footer = {
  pipeline: copy("Pipeline"),
  support: copy("Support"),
  journeyLink: copy("3D Supply Journey"),
  estimatorLink: copy("Run Estimator"),
  showcaseLink: copy("Product Showcase"),
  expertiseLink: copy("Capabilities"),
  faqLink: copy("Supply Chain FAQ"),
  aboutLink: copy("About Dojo"),
  copyright: copy("©2026 All rights reserved by Dojo Design & Sourcing"),
};

export const contact = {
  eyebrow: copy("Connect With Us!"),
  submitButton: copy("Send Quote Brief"),
  placeholder: copy("Tell us garment type, target quantity, and destination port…"),
  receipt: copy("Our sourcing and merchandising leads will respond within 24 hours."),
  linkedin: social, instagram: social, x: social,
};

export const showcase = {
  backButton: copy("Back To 3D Journey"),
  estimateButton: copy("Estimate Run"),
  projectsLabel: copy("The Sample Room"),
  gridHelp: copy("Filter by stage or click any apparel, factory, or logistics build for full specifications."),
  deckHelp: copy("Drag horizontally to browse production builds, or click any card to inspect specifications."),
  allLabel: copy("All Builds"),
  designLabel: copy("Design & 3D"),
  productionLabel: copy("Factory & QC"),
  logisticsLabel: copy("Truck & Ocean"),
  gridLabel: copy("Studio Grid"),
  deckLabel: copy("Drag Deck"),
  sampleButton: copy("Request Sample"),
  expertiseLabel: copy("The Craft"),
  expertiseBody: copy("Five integrated stages taking your clothing brand from tech pack to warehouse arrival."),
  detailsButton: copy("Details"),
  overviewTitle: copy("Apparel capabilities at a glance"),
  overviewBody: copy("Dojo Design & Sourcing helps clothing brands develop and ship apparel from Bangladesh. Explore the services and production examples below."),
};

export const brandNames = [
  "NORTHERN LOOM", "APEX APPAREL", "VERMONT KNIT", "PACIFIC DENIM",
  "EUROLINE STUDIO", "METRO OUTERWEAR", "ATLANTIC FREIGHT", "CRESTLINE RETAIL",
];
export const brands = z.array(z.strictObject({
  name: z.string().trim().min(1).max(80),
  image: image.or(z.literal("")),
  published: z.boolean(),
})).length(brandNames.length).default(brandNames.map((name) => ({ name, image: "", published: true })));

export const overviewServices = z.array(z.strictObject({
  name: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(3000),
})).length(SERVICES.length).default(SERVICES.map(({ name, description }) => ({ name, description })));
