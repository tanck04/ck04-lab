/**
 * Personal details.
 *
 * `resumeUrl` is intentionally undefined: no resume file has been supplied, and
 * a placeholder link is worse than an absent one. The shell omits the action
 * entirely rather than rendering a dead link. Supplying a URL here is the only
 * change needed to surface it.
 */
export interface ProfileLink {
  label: string;
  url: string;
}

export const PROFILE = {
  name: "Tan Chuen Keat",
  positioning:
    "Engineer working across computer vision, systems and interactive frontends — with a bias toward what the evidence actually supports.",
  email: "tan.chuen.keat@gmail.com",
  github: "https://github.com/tanck04",
  resumeUrl: undefined as string | undefined,
} as const;

/** Contact and profile destinations, in the order the shell presents them. */
export const PROFILE_LINKS: ProfileLink[] = [
  { label: "GitHub", url: PROFILE.github },
  { label: "Email", url: `mailto:${PROFILE.email}` },
];
