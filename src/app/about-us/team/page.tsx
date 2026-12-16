import type { Metadata } from "next";
import { getImage } from "@/content/images";
import { SectionBackdrop } from "@/components/ui/SectionBackdrop";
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
        <section aria-label="Team members" className="relative isolate overflow-hidden bg-paper py-16 sm:py-20">
        <SectionBackdrop image={getImage("about-boardroom")!} side="right" opacity={0.08} />
          <Container>
            <TeamGrid members={team} />
          </Container>
        </section>
      </AboutShell>
    </>
  );
}
