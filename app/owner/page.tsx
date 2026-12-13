// app/owner/page.tsx
// The owner's sign-in for the community chat (chat under your own name and photo).
// Not linked anywhere and hidden from search engines.

import type { Metadata } from "next";
import { cookies } from "next/headers";
import { OWNER_COOKIE, isOwnerToken } from "@/lib/chat-owner";
import OwnerSignIn from "./OwnerSignIn";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: `Owner sign-in · ${site.name}`,
  robots: { index: false, follow: false },
};

export default async function OwnerPage() {
  const signedIn = isOwnerToken((await cookies()).get(OWNER_COOKIE)?.value);
  return <OwnerSignIn signedIn={signedIn} />;
}
