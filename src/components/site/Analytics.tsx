import Script from "next/script";

/**
 * Google Analytics 4 and the Meta Pixel, on the public site only.
 * Each loads only when its id is set: NEXT_PUBLIC_GA_ID (G-…) and NEXT_PUBLIC_META_PIXEL_ID (digits).
 * Click and lead events are sent from src/components/site/track.ts.
 */
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const gaId = GA_ID && /^G-[A-Z0-9]+$/i.test(GA_ID.trim()) ? GA_ID.trim() : undefined;
const pixelId = PIXEL_ID && /^\d+$/.test(PIXEL_ID.trim()) ? PIXEL_ID.trim() : undefined;

export default function Analytics() {
  return (
    <>
      {gaId ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${gaId}');`}
          </Script>
        </>
      ) : null}
      {pixelId ? (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');fbq('track','PageView');`}
        </Script>
      ) : null}
    </>
  );
}
