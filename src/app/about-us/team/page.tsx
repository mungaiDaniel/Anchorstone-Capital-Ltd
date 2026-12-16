import type { Metadata } from "next";
import { siteConfig, team } from "@/content/site";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { TeamGrid } from "@/components/team/TeamGrid";
import { JsonLd } from "@/components/seo/JsonLd";
import { AboutShell } from "@/components/about/AboutShell";

export const metadata: Metadata = pageMetadata({
  title: "Meet the Team",
  description: `The leadership team behind ${siteConfig.shortName}: decades of experience in banking, credit, sales, investment and wealth advisory.`,
  path: "/about-us/team",
});

export default function TeamPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "About Us", path: "/about-us" },
          { name: "Meet the Team", path: "/about-us/team" },
        ])}
      />
      <AboutShell
        current="/about-us/team"
        eyebrow="Our People"
        title="Meet the Team"
        intro="Experienced professionals providing direction, expertise and stewardship to Anchorstone Capital."
        breadcrumbLabel="Meet the Team"
      >
        <section aria-label="Team members" className="bg-paper py-16 sm:py-20">
          <Container>
            <TeamGrid members={team} />
          </Container>
        </section>
      </AboutShell>
    </>
  );
}
