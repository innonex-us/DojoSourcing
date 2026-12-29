import type { SiteContent } from "./content";
import { SITE, SITE_URL } from "./site";

function list(items: string[]) {
  return items.length ? items.map((item) => `- ${item}`).join("\n") : "No details are currently available.";
}

export function llmsSummary(content: SiteContent) {
  const projects = content.projects.map(
    (item) => `${item.title}: ${item.summary}`,
  );
  const services = content.expertise.map(
    (item) => `${item.title}: ${item.body}`,
  );

  return `# ${SITE.name}

${content.home.overview.body}

Website: ${SITE_URL}
Email: ${content.home.contact.email}

## Pages

- [Home](${SITE_URL}/): Apparel design, sourcing and production support
- [Showcase](${SITE_URL}/showcase): Apparel production capabilities and examples
- [Company information](${SITE_URL}/llms-full.txt): Services, showcase items and common questions
- [Sitemap](${SITE_URL}/sitemap.xml)

## Published showcase items

${list(projects)}

## Services

${list(services)}
`;
}

export function llmsFull(content: SiteContent) {
  const projects = content.projects.map(
    (item) => `### ${item.title}

${item.summary}

Category: ${item.category}
Minimum order: ${item.moq}
Fabric or specification: ${item.gsm}
Quality check: ${item.qc}
Shipping: ${item.freight}`,
  );
  const expertise = content.expertise.map(
    (item) => `### ${item.title}

${item.body}`,
  );
  const faqs = content.faqs.map(
    (item) => `### ${item.title}

${item.body}`,
  );

  return `# ${SITE.name}: Company and Services

Website: ${SITE_URL}
Email: ${content.home.contact.email}
Location: ${SITE.foundingLocation}

## About Dojo

${content.home.overview.body}

## Apparel design and development

### ${content.home.hero.title}

${content.home.hero.body}

## Published showcase items

${list(projects)}

## Services

${list(expertise)}

## Common questions

${list(faqs)}

For service details or a project discussion, visit [${SITE_URL}](${SITE_URL}) or the [apparel showcase](${SITE_URL}/showcase).
`;
}
