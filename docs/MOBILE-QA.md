# Mobile design and interaction review

Reviewed the 18 standard routes in both Bangla and English (36 public pages), plus the authenticated admin landing page, using the browser at 390×844 and 320×740. Checked rendered heading presence, document width and oversized form controls. No horizontal document overflow remained across those 74 page/viewport checks. New custom CMS pages inherit the same responsive components; arbitrary future content is not guaranteed to fit without review.

Representative visual review covered the 320px laptop preview and contact action bar. Corrected the WhatsApp label being displayed twice due to font-size overrides; equalized the three bottom contact actions and removed decorative tags on the smallest screens. Earlier design checks covered mobile pricing, navigation and admin detail views.

Tap interaction: a short card tap or the explicit mobile button triggers a 750ms lift/tilt, laptop movement, tag movement and light feedback. Browser checks confirmed tap-active state, the tap-card animation, automatic cleanup and disabled response while preview is paused. The implementation uses passive pointer handlers, never captures the pointer and never prevents scrolling; movement beyond 12px or a long press is excluded. Reduced-motion preference disables the motion.

Testing used a desktop browser with mobile viewport sizes and pointer clicks. Physical Android/iOS hardware and real touch gesture emulation were not available in this review. The mobile-width fallback exercises the same tap animation from a mouse click; actual touch/pen pointer events are supported by the handler.

Design decisions: one consistent ink/mint visual system; larger touch targets; readable Bengali type; single-column actions at 320px; comfortable text spacing; wrapping contact details; stable forms; functional animation with a pause control rather than persistent decorative motion.
