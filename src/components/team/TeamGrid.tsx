"use client";

import type { ReactNode } from "react";
import type { TeamMember } from "@/content/site";
import { StaggerGroup, StaggerItem } from "@/components/motion/Stagger";
import { ProfileDrawer } from "./ProfileDrawer";
import { TeamCard } from "./TeamCard";
import { useMemberDrawer } from "./useMemberDrawer";

/** The /about-us/team grid: hover cards + a shareable profile drawer (?member=slug). */
export function TeamGrid({ members }: { members: TeamMember[] }) {
  const { slug, open, close } = useMemberDrawer(members.map((m) => m.slug));
  return (
    <>
      <StaggerGroup as="ul" className="team-grid grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {members.map((m, i) => (
          <StaggerItem as="li" key={m.slug}>
            <TeamCard member={m} onOpen={open} priority={i < 2} />
          </StaggerItem>
        ))}
      </StaggerGroup>
      <ProfileDrawer member={members.find((m) => m.slug === slug) ?? null} onClose={close} />
    </>
  );
}

/** A single person's card with the same hover + drawer behaviour (CEO page, home teaser). */
export function MemberShowcase({
  member,
  className = "",
  priority,
  fill,
  sizes,
}: {
  member: TeamMember;
  className?: string;
  priority?: boolean;
  fill?: boolean;
  sizes?: string;
}): ReactNode {
  const { slug, open, close } = useMemberDrawer([member.slug]);
  return (
    <div className={`team-grid ${className}`}>
      <TeamCard member={member} onOpen={open} priority={priority} fill={fill} sizes={sizes} />
      <ProfileDrawer member={slug === member.slug ? member : null} onClose={close} />
    </div>
  );
}
