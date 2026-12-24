import Script from "next/script";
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
      {googleTagManagerEnabled ? (
        <>
          <script async src={GOOGLE_TAG_MANAGER_SCRIPT_URL} />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());

              gtag('config', '${GOOGLE_TAG_MANAGER_ID}');
            `}
          </Script>
        </>
      ) : null}
      {children}
    </>
  );
}
