import type { Metadata } from "next";
import { SectionBackdrop } from "@/components/ui/SectionBackdrop";
import { getImage } from "@/content/images";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { siteConfig, whatsappUrl } from "@/content/site";
import { breadcrumbJsonLd, organizationJsonLd, pageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { MapEmbed } from "@/components/sections/MapEmbed";
import { ContactForm } from "@/components/forms/ContactForm";
import { BookingForm } from "@/components/forms/BookingForm";
import { bookableDates, formatBookingDate } from "@/lib/forms/booking";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us — Anchorstone Capital, Koinange Street, Nairobi",
  description: `Get in touch with ${siteConfig.shortName}. Visit us at Emperor Plaza, Koinange Street, Nairobi, call ${siteConfig.contact.phone.display} or send a message.`,
  path: "/contact-us",
});

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function ContactPage({ searchParams }: PageProps<"/contact-us">) {
  const sp = await searchParams;
  const { contact } = siteConfig;
  const wa = whatsappUrl();
  const dates = bookableDates().map((value) => {
    const d = new Date(`${value}T00:00:00Z`);
    const fmt = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-GB", { ...o, timeZone: "UTC" });
    return { value, weekday: fmt({ weekday: "short" }), day: fmt({ day: "numeric" }), month: fmt({ month: "short" }), label: formatBookingDate(value) };
  });

  const details = [
    { icon: MapPin, label: "Visit us", content: <p>{contact.address.display}</p> },
    {
      icon: Phone,
      label: "Call us",
      content: (
        <a href={contact.phone.href} className="font-semibold text-brand link-body">
          {contact.phone.display}
        </a>
      ),
    },
    {
      icon: Mail,
      label: "Email us",
      content: (
        <a href={contact.email.href} className="font-semibold break-all text-brand link-body">
          {contact.email.display}
        </a>
      ),
    },
    ...(wa
      ? [
          {
            icon: MessageCircle,
            label: "WhatsApp",
            content: (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand link-body">
                Chat with us<span className="sr-only"> (opens in a new tab)</span>
              </a>
            ),
          },
        ]
      : []),
    ...(contact.officeHours ? [{ icon: Clock, label: "Office hours", content: <p>{contact.officeHours}</p> }] : []),
  ];

  return (
    <>
      <JsonLd data={[organizationJsonLd(), breadcrumbJsonLd([{ name: "Contact Us", path: "/contact-us" }])]} />
      <PageHero image={getImage("partners-coffee")} eyebrow="Contact Us" title="Talk to us." intro="Questions about a product, an application or a partnership? We’d love to hear from you." breadcrumb={[{ label: "Contact Us" }]} />
      <section aria-label="Contact" className="relative isolate overflow-hidden bg-paper pb-16 sm:pb-20">
        <SectionBackdrop image={getImage("partners-coffee")!} side="right" opacity={0.1} />
        <Container className="grid items-start gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-14">
          <div>
            <SplitHeading text="Our details" className="text-3xl" />
            <ul className="mt-8 space-y-6">
              {details.map(({ icon: IconCmp, label, content }) => (
                <li key={label} className="flex items-start gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-tint text-brand">
                    <IconCmp aria-hidden="true" className="size-5" strokeWidth={1.5} />
                  </span>
                  <div>
                    <p className="eyebrow text-muted">{label}</p>
                    <div className="mt-1 text-ink">{content}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <ContactForm initialTopic={first(sp.topic)} />
        </Container>
      </section>
      <section id="book" aria-label="Book an appointment" className="relative isolate overflow-hidden scroll-mt-24 bg-paper pb-16 sm:pb-20">
        <SectionBackdrop image={getImage("about-collab")!} side="left" opacity={0.1} />
        <Container className="mx-auto max-w-3xl">
          <BookingForm dates={dates} />
        </Container>
      </section>
      <section aria-label="Map" className="bg-paper pb-20 sm:pb-28">
        <Container>
          <MapEmbed />
        </Container>
      </section>
    </>
  );
}
