import Script from 'next/script';
import LazyAdUnit from './LazyAdUnit';

// Opt in from substantive pages only, after the main content. Ownership
// verification stays in the root layout, independent of ad placement.
export default function ContentAd() {
    if (process.env.NODE_ENV !== 'production') return null;
    return (
        <>
            <Script
                src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4509784482094331"
                strategy="lazyOnload"
                crossOrigin="anonymous"
            />
            <LazyAdUnit slotId="2812628769" format="horizontal" className="mb-8" />
        </>
    );
}
