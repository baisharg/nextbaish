import type { StaticImageData } from "next/image";
import aiSafetyBanner from "@/public/images/events/ai-safety-banner.jpg";
import baishTeamBranding from "@/public/images/events/baish-team-branding.jpg";
import codingWorkshop from "@/public/images/events/coding-workshop-golden-hour.jpg";
import communityGroup from "@/public/images/events/community-group-photo.jpg";
import retreatStudySession from "@/public/images/events/retreat-study-session.jpg";
import teamArgentinaFlag from "@/public/images/events/team-argentina-flag.jpg";
import type en from "@/app/[locale]/dictionaries/en.json";

/** Every event photo has a description under `photos` in the dictionaries. */
export type PhotoId = keyof typeof en.photos;

export const PHOTOS: Record<PhotoId, StaticImageData> = {
  "community-group-photo": communityGroup,
  "coding-workshop-golden-hour": codingWorkshop,
  "baish-team-branding": baishTeamBranding,
  "retreat-study-session": retreatStudySession,
  "ai-safety-banner": aiSafetyBanner,
  "team-argentina-flag": teamArgentinaFlag,
};
