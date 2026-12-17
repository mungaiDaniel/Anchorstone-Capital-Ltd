import type { Metadata } from "next";
import { statSync } from "node:fs";
import { join } from "node:path";
import { Download, FileText } from "lucide-react";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { getImage } from "@/content/images";
import { downloadGroups, onlineForms } from "@/content/downloads";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { SectionBackdrop } from "@/components/ui/SectionBackdrop";
import { CTABand } from "@/components/ui/CTABand";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";

export const metadata: Metadata = pageMetadata({
  title: "Forms & Downloads",
  description: "Download Anchorstone Capital forms and documents, or complete our application and contact forms online.",
  path: "/downloads",
});

function sizeOf(href: string) {
  try {
    const kb = statSync(join(process.cwd(), "public", href)).size / 1024;
    return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(kb))} KB`;
  } catch {
    return "";
  }
}

export default function DownloadsPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Forms & Downloads", path: "/downloads" }])} />
      <PageHero
        image={getImage("partners-meeting")}
        eyebrow="Forms & Downloads"
        title="Forms and documents."
        intro="Download our forms to print and complete, or fill in our application and contact forms online."
        breadcrumb={[{ label: "Forms & Downloads" }]}
      />

      {downloadGroups.map((g, gi) => (
        <section key={g.title} aria-labelledby={`dl-${gi}`} className="relative isolate overflow-hidden bg-paper py-14 sm:py-20">
          {gi === 0 && <SectionBackdrop image={getImage("about-collab")!} side="right" opacity={0.1} />}
          <Container>
            <Reveal>
              <h2 id={`dl-${gi}`} className="text-3xl sm:text-4xl">
                {g.title}
              </h2>
              <p className="mt-3 max-w-2xl text-lg">{g.intro}</p>
            </Reveal>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {g.items.map((item) => (
                <Reveal key={item.title} className="flex flex-col rounded-3xl border border-line bg-white p-7 shadow-card">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-tint text-brand">
                    <FileText aria-hidden="true" className="size-6" />
                  </span>
                  <h3 className="mt-5 text-2xl">{item.title}</h3>
                  <p className="mt-2 flex-1 leading-relaxed">{item.description}</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    {item.files.map((f, i) => {
                      const size = sizeOf(f.href);
                      return (
                        <ButtonLink key={f.href} href={f.href} download variant={i === 0 ? "primary" : "secondary"} size="md">
                          <Download aria-hidden="true" className="size-4" />
                          {f.label}
                          <span className="text-xs opacity-75">
                            {f.type}
                            {size ? ` · ${size}` : ""}
                          </span>
                        </ButtonLink>
                      );
                    })}
                  </div>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      ))}

      <section aria-labelledby="online-title" className="bg-tint py-14 sm:py-20">
        <Container>
          <Reveal>
            <h2 id="online-title" className="text-3xl sm:text-4xl">
              Prefer to do it online?
            </h2>
            <p className="mt-3 max-w-2xl text-lg">These forms can be completed on this website. We will get back to you quickly.</p>
          </Reveal>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {onlineForms.map((f) => (
              <Reveal key={f.title} className="flex flex-col rounded-3xl border border-line bg-white p-6 shadow-card">
                <h3 className="text-xl">{f.title}</h3>
                <p className="mt-2 flex-1 text-[0.95rem] leading-relaxed">{f.description}</p>
                <ButtonLink href={f.href} variant="secondary" size="md" arrow className="mt-5 self-start">
                  {f.cta}
                </ButtonLink>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <CTABand title="Need help with a form?" description="Our team will gladly walk you through it. Call, email or visit us at Emperor Plaza." />
    </>
  );
}
