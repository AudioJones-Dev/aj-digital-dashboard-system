"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { experienceProfiles } from "../tokens/tokens";

export type ExperienceProfileId = keyof typeof experienceProfiles;
export type ExperienceProfileSpec = (typeof experienceProfiles)[ExperienceProfileId];

export const EXPERIENCE_PROFILE_LIST: readonly ExperienceProfileSpec[] = Object.values(
  experienceProfiles,
);

const ProfileContext = createContext<{
  readonly profileId: ExperienceProfileId;
  readonly profile: ExperienceProfileSpec;
  readonly setProfileId: (next: ExperienceProfileId) => void;
}>({
  profileId: "cinematic-spatial",
  profile: experienceProfiles["cinematic-spatial"],
  setProfileId: () => {},
});

export function ExperienceProfileProvider({
  initialProfile = "cinematic-spatial",
  children,
}: {
  readonly initialProfile?: ExperienceProfileId;
  readonly children: ReactNode;
}) {
  const [profileId, setProfileId] = useState<ExperienceProfileId>(initialProfile);

  useEffect(() => {
    document.documentElement.dataset.ajdsProfile = profileId;
    return () => {
      delete document.documentElement.dataset.ajdsProfile;
    };
  }, [profileId]);

  const profile = experienceProfiles[profileId];

  return (
    <ProfileContext.Provider value={{ profileId, profile, setProfileId }}>
      <div data-ajds-profile={profileId}>{children}</div>
    </ProfileContext.Provider>
  );
}

export function useExperienceProfile() {
  return useContext(ProfileContext);
}
