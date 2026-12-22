import Image from "next/image";
import type { ReactNode } from "react";
import { initials, type TeamMember } from "@/app/data/team";
import { TeamLinksRow } from "./team-links";

/** Square portrait. Most photos are cut-outs, so the tint shows behind them. */
export function MemberPhoto({ member, sizes }: { member: TeamMember; sizes: string }) {
  if (!member.photo) {
    return (
      <div
        className="grid aspect-square place-items-center bg-tint font-serif text-4xl font-semibold text-violet"
        aria-hidden="true"
      >
        {initials(member.name)}
      </div>
    );
  }
  return (
    <Image
      src={member.photo}
      alt=""
      width={400}
      height={400}
      sizes={sizes}
      className="photo aspect-square"
    />
  );
}

/** One person in a team grid: photo, name, role and profiles. */
export function MemberCard({
  member,
  role,
  children,
}: {
  member: TeamMember;
  role?: string;
  children?: ReactNode;
}) {
  return (
    <li>
      <MemberPhoto member={member} sizes="(max-width: 700px) 45vw, 220px" />
      <h4 className="mt-3">{member.name}</h4>
      {role && <p className="small mt-1 leading-snug">{role}</p>}
      {children}
      <TeamLinksRow name={member.name} links={member.links} />
    </li>
  );
}
