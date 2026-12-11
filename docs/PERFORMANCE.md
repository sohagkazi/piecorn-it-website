# Loading performance update

- Homepage uncompressed HTML measured using the same baseline content: 104,690 -> 22,898 bytes (about 78% smaller). This is HTML size, not a guaranteed load-time percentage.
- Rendered transparent PNG: 421,204 -> 31,021 bytes (about 93% smaller). Original source artwork retained. Runtime uses the 256px optimized PNG.
- Public CSS and JavaScript are separate versioned resources with immutable one-year cache headers; matching ETags return 304. A changed build creates a new asset version so updates are not trapped in old caches.
- Main script uses defer. Font CSS loads without blocking rendering and font-display remains swap. Nested CSS @import removed from the served stylesheet.
- Small inline loader bootstrap uses the supplied logo with a CSS pulse and progress accent. It clears on DOM ready, restores correctly on pageshow and has a timeout safety fallback. No minimum animation duration or artificial loading delay.
- Public header and footer contain no Admin link. The direct authenticated /admin route is retained.
- Public page HTML, admin HTML and private APIs remain no-store; live CMS changes and private order data are not cached as static content.
- Existing application tests and new performance regression checks pass. Local browser verified styled homepage, optimized logo, loader removal, working navigation and admin order list.

Actual loading time varies with the visitor's network, device, font cache and hosting response. No production Lighthouse score or seconds-based speed guarantee was measured.
