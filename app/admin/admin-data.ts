import type { SiteContent } from "../lib/content";

export type AdminSection = "brands" | "overviewServices" | "projects" | "showcase" | "expertise" | "home" | "stages" | "services" | "faqs";
export type EditorFields = Record<string, string | boolean>;
export type AdminRow = { key: string; title: string; detail: string; image?: string; published?: boolean };

export const sectionRoutes: Record<AdminSection, { slug: string; title: string; group: "catalog" | "website" }> = {
  brands: { slug: "brands", title: "Brand logos", group: "website" },
  overviewServices: { slug: "overview-services", title: "Service summaries", group: "website" },
  projects: { slug: "showcase", title: "Showcase", group: "catalog" },
  showcase: { slug: "showcase-page", title: "Showcase page", group: "website" },
  expertise: { slug: "expertise", title: "Expertise", group: "website" },
  home: { slug: "home", title: "Home page", group: "website" },
  stages: { slug: "journey", title: "Journey slides", group: "website" },
  services: { slug: "design-services", title: "Design services", group: "website" },
  faqs: { slug: "faqs", title: "FAQs", group: "website" },
};

export const homeSections: { key: keyof SiteContent["home"]; title: string }[] = [
  { key: "navigation", title: "Navigation & logo" },
  { key: "hero", title: "Hero" },
  { key: "experience", title: "Experience" },
  { key: "estimator", title: "Run estimator" },
  { key: "faq", title: "FAQ heading" },
  { key: "contact", title: "Contact" },
  { key: "overview", title: "Company overview" },
  { key: "footer", title: "Footer" },
];

export const fieldLabels: Record<string, string> = {
  title: "Title",
  name: "Name",
  description: "Description",
  logo: "Site logo",
  badge: "Network badge",
  poster: "Hero poster",
  video: "Hero background",
  linkedin: "LinkedIn URL",
  instagram: "Instagram URL",
  x: "X URL",
  receipt: "Confirmation message",
  placeholder: "Project details prompt",
  published: "Visible on the website",
  meta: "Subtitle",
  category: "Category",
  moq: "Minimum order",
  gsm: "Fabric / GSM",
  qc: "Quality control",
  freight: "Freight",
  summary: "Description",
  body: "Description",
  email: "Contact email",
  alt: "Image description",
  eyebrow: "Intro label",
  journeyButton: "Journey button",
  showcaseButton: "Showcase button",
  formTitle: "Form heading",
  tag: "Navigation label",
  label: "Label",
  lede: "Intro text",
  sectionTitle: "Secondary heading",
  sectionBody: "Secondary text",
  blurb: "Description",
  bullet: "Highlight",
  projectsTitle: "Items heading",
  expertiseTitle: "Expertise heading",

};

export function sectionFromSlug(slug: string): AdminSection | null {
  return (Object.keys(sectionRoutes) as AdminSection[]).find((key) => sectionRoutes[key].slug === slug) ?? null;
}

export function pathForSection(section: AdminSection) {
  return `/admin/${sectionRoutes[section].slug}`;
}

function itemIndex(content: SiteContent, section: AdminSection, key: string) {
  if (section === "projects") return content.projects.findIndex((item) => item.id === key);
  if (section === "expertise") return content.expertise.findIndex((item) => item.id === key);
  if (section === "stages") return content.stages.findIndex((item) => item.id === key);
  if (section === "services") return content.services.findIndex((item) => item.mode === key);
  if (section === "faqs" || section === "brands" || section === "overviewServices") return Number(key);
  return -1;
}

export function editorFields(content: SiteContent, section: AdminSection, key: string): EditorFields | null {
  if (section === "projects" && key === "new") {
    return {
      id: crypto.randomUUID(),
      title: "",
      category: "design",
      image: "",
      meta: "",
      summary: "",
      moq: "",
      gsm: "",
      qc: "",
      freight: "",
      published: true,
    };
  }
  if (section === "faqs" && key === "new") return { title: "", body: "" };
  if (section === "showcase") return key === "settings" ? content.showcase : null;
  if (section === "home") {
    if (!homeSections.some((item) => item.key === key)) return null;
    const home = content.home[key as keyof SiteContent["home"]];
    return home ? home : null;
  }

  const index = itemIndex(content, section, key);
  if (section === "brands" || section === "overviewServices") return content[section][index] ?? null;
  if (section === "projects") return index < 0 ? null : content.projects[index];
  if (section === "expertise") return index < 0 ? null : content.expertise[index];
  if (section === "services") return index < 0 ? null : content.services[index];
  if (section === "faqs") return Number.isInteger(index) && index >= 0 ? content.faqs[index] : null;
  if (section === "stages") {
    const stage = content.stages[index];
    if (!stage) return null;
    if (stage.id === "design-innovation") return { tag: stage.tag, title: stage.title };
    if (stage.id === "ready-to-ship") return stage;
    return { tag: stage.tag, title: stage.title, image: stage.image, alt: stage.alt, body: stage.body };
  }
  return null;
}

export function rowsForSection(content: SiteContent, section: AdminSection): AdminRow[] {
  if (section === "brands" || section === "overviewServices") {
    return content[section].map((item, index) => ({
      key: String(index), title: item.name,
      detail: "description" in item ? item.description : item.published ? "Visible" : "Hidden",
      image: "image" in item ? item.image : undefined,
    }));
  }
  if (section === "projects") {
    return content.projects.map((item) => ({
      key: item.id,
      title: item.title,
      detail: item.meta,
      image: item.image,
      published: item.published,
    }));
  }
  if (section === "showcase") {
    return [{ key: "settings", title: "Showcase headings", detail: content.showcase.title }];
  }
  if (section === "home") {
    return homeSections.map(({ key, title }) => {
      const item = content.home[key];
      return {
        key,
        title,
        detail: "title" in item ? item.title : "body" in item ? item.body : "Header and Journey links",
        image: key === "hero" ? content.home.hero.poster : key === "navigation" ? content.home.navigation.logo : undefined,
      };
    });
  }
  if (section === "expertise") {
    return content.expertise.map((item) => ({ key: item.id, title: item.title, detail: item.body, image: item.image }));
  }
  if (section === "stages") {
    return content.stages.map((item) => ({ key: item.id, title: item.title, detail: item.tag, image: item.image || undefined }));
  }
  if (section === "services") {
    return content.services.map((item) => ({ key: item.mode, title: item.label, detail: item.blurb, image: item.image }));
  }
  return content.faqs.map((item, index) => ({ key: String(index), title: item.title, detail: item.body }));
}

export function applyEditorFields(
  content: SiteContent,
  section: AdminSection,
  key: string,
  fields: EditorFields,
): SiteContent {
  const updated = structuredClone(content);
  if (section === "brands" || section === "overviewServices") {
    Object.assign(updated[section][Number(key)], fields);
    return updated;
  }
  if (section === "showcase") {
    Object.assign(updated.showcase, fields);
    return updated;
  }
  if (section === "home") {
    Object.assign(updated.home[key as keyof SiteContent["home"]], fields);
    return updated;
  }
  if (section === "projects") {
    if (key === "new") updated.projects.push(fields as SiteContent["projects"][number]);
    else {
      const index = itemIndex(updated, section, key);
      if (index >= 0) Object.assign(updated.projects[index], fields);
    }
    return updated;
  }
  if (section === "expertise") {
    const index = itemIndex(updated, section, key);
    if (index >= 0) Object.assign(updated.expertise[index], fields);
    return updated;
  }
  if (section === "stages") {
    const index = itemIndex(updated, section, key);
    if (index >= 0) Object.assign(updated.stages[index], fields);
    return updated;
  }
  if (section === "services") {
    const index = itemIndex(updated, section, key);
    if (index >= 0) Object.assign(updated.services[index], fields);
    return updated;
  }
  if (section === "faqs") {
    if (key === "new") updated.faqs.push(fields as SiteContent["faqs"][number]);
    else {
      const index = itemIndex(updated, section, key);
      if (index >= 0) Object.assign(updated.faqs[index], fields);
    }
  }
  return updated;
}

export function imageOptions(content: SiteContent, initial: SiteContent) {
  const all = [initial, content].flatMap((item) => [
    item.home.hero.poster, item.home.navigation.logo, item.home.experience.badge,
    ...item.brands.map((brand) => brand.image),
    ...item.projects.map((project) => project.image),
    ...item.stages.map((stage) => stage.image),
    ...item.services.map((service) => service.image),
    ...item.expertise.map((entry) => entry.image),
  ]);
  return [...new Set(all.filter(Boolean))];
}
