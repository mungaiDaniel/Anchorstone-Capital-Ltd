import type { Metadata } from "next";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { IconBadge } from "@/components/ui/IconBadge";
import { Pill } from "@/components/ui/Pill";
import { NumberedList } from "@/components/ui/NumberedList";
import { Steps } from "@/components/ui/Steps";
import { StatBand } from "@/components/ui/StatBand";
import { Accordion } from "@/components/ui/Accordion";
import { FilterChipsDemo } from "./FilterChipsDemo";
import { PageHero } from "@/components/ui/PageHero";
import { CTABand } from "@/components/ui/CTABand";
import { Container } from "@/components/ui/Container";
import { DiagonalDivider } from "@/components/ui/DiagonalDivider";
import { Watermark } from "@/components/ui/Watermark";
import { howItWorks, products } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { RevealStagger, RevealStaggerItem } from "@/components/motion/Stagger";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { CountUp } from "@/components/motion/CountUp";

// Style review page: not indexed and excluded from the sitemap.
export const metadata: Metadata = { title: "UI kit", robots: { index: false, follow: false } };

function Block({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-10">
      <p className="eyebrow mb-5 text-muted">{name}</p>
      {children}
    </section>
  );
}

export default function UiKitPage() {
  return (
    <>
      <PageHero eyebrow="Design system" title="UI kit" intro="Every shared component, for review." />
      <Container className="pb-20">
        <Block name="Motion foundation: Reveal, RevealStagger, SplitHeading, ParallaxImage, CountUp">
          <div className="h-[60vh]" aria-hidden="true" />
          <SplitHeading text="Credit that moves you forward, one word at a time" className="max-w-2xl text-4xl" />
          <Reveal className="mt-10 max-w-xl rounded-2xl bg-tint p-6">Reveal: fades in and slides up 24px when 20% visible, once.</Reveal>
          <RevealStagger className="mt-10 grid gap-4 sm:grid-cols-3">
            {["One", "Two", "Three"].map((t) => (
              <RevealStaggerItem key={t} className="rounded-2xl bg-navy p-6 text-white">
                Stagger {t}
              </RevealStaggerItem>
            ))}
          </RevealStagger>
          <ParallaxImage src="/brand/team/gilbert-lekilabu.jpg" alt="" sizes="(min-width: 1024px) 60vw, 100vw" className="mt-10 aspect-[16/9] rounded-3xl" />
          <p className="mt-10 text-5xl font-semibold text-navy">
            <CountUp value={51675780} prefix="KES " />
          </p>
        </Block>
        <Block name="Eyebrow + SectionHeading">
          <Eyebrow>Eyebrow label</Eyebrow>
          <SectionHeading eyebrow="Section" title="A section heading" description="With an optional intro paragraph." />
        </Block>
        <Block name="Button">
          <div className="flex flex-wrap items-center gap-4">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <ButtonLink href="#" variant="link-arrow" arrow>
              Link arrow
            </ButtonLink>
            <span className="on-dark rounded-xl bg-navy p-4">
              <Button variant="ghost-light">Ghost light</Button>
            </span>
          </div>
        </Block>
        <Block name="Card, IconBadge, Pill">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Card>
              <IconBadge name="car" />
              <h3 className="mt-4 text-xl">Card title</h3>
              <p className="mt-2">Card body text.</p>
            </Card>
            <Card className="flex items-center gap-3">
              <IconBadge name="user" size="lg" />
              <Pill>Pill</Pill>
              <Pill tone="outline">Outline</Pill>
            </Card>
          </div>
        </Block>
        <Block name="NumberedList">
          <NumberedList items={products[0].requirements} />
        </Block>
        <Block name="Steps">
          <Steps steps={howItWorks} />
        </Block>
        <Block name="Accordion">
          <Accordion items={products[0].faqs} />
        </Block>
        <Block name="FilterChips">
          <FilterChipsDemo />
        </Block>
        <Block name="Watermark + DiagonalDivider">
          <div className="on-dark relative isolate h-56 overflow-hidden bg-navy">
            <Watermark className="top-4 right-4" />
            <DiagonalDivider />
          </div>
        </Block>
      </Container>
      <StatBand tone="dark" />
      <div className="pt-20">
        <CTABand />
      </div>
    </>
  );
}
