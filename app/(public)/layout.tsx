import CookieConsent from "@/components/CookieConsent";
import {
  GOOGLE_TAG_MANAGER_ID,
  GOOGLE_TAG_MANAGER_SCRIPT_URL,
  isGoogleTagManagerEnabled,
} from "@/lib/google-tag-manager";

export default function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const googleTagManagerEnabled = isGoogleTagManagerEnabled();

  return (
    <>
      {children}
      <CookieConsent
        analyticsEnabled={googleTagManagerEnabled}
        measurementId={GOOGLE_TAG_MANAGER_ID}
        analyticsScriptUrl={GOOGLE_TAG_MANAGER_SCRIPT_URL}
      />
    </>
  );
}
