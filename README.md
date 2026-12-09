# NABRAS | نَبْراس

**Your Digital Safety Companion** — a global, privacy-conscious product concept that helps people understand warning signals in links, messages and online offers.

## Current MVP

This repository currently contains a responsive, bilingual (Arabic/English) front-end prototype.

- Link, message, job-offer and shopping-offer input modes.
- Local, rule-based signal checks in the browser.
- Clear explanations and cautious recommendations.
- No account, server, external API or data submission.
- Responsive desktop and mobile layouts.

## Improved local analysis\n\nThe local rules now recognize explicit and bare domains, shortened links, non-HTTPS URLs, IP-based destinations, URL user-info tricks, punycode domains, executable download links, urgency language and requests for sensitive data. These are explainable indicators only; they can produce false positives and false negatives. Automated Node.js tests cover representative benign and suspicious examples.\n\n## Important limitations

This is **not a production security scanner**. The current checks are heuristic demonstrations only. They do not query live threat-intelligence feeds, visit or crawl URLs, verify sender identities, scan files, or prove that a link or offer is safe or malicious. A result with no detected signals must never be interpreted as a safety guarantee.

Do not submit passwords, payment details, one-time codes or sensitive personal information.

## Run locally

Open `index.html` in a modern browser. No build step or package installation is required.

## Project principles

1. Explain evidence and uncertainty; never promise absolute safety.
2. Minimize collection and retention of user-submitted content.
3. Keep untrusted input out of executable HTML.
4. Require human confirmation for consequential actions.
5. Add live scanning only after server-side security, privacy and abuse controls are designed and tested.

## Next engineering milestones

- Automated static checks and accessibility review.
- Threat-intelligence provider evaluation and server-side URL analysis.
- Privacy and data-retention design.
- Test corpus with benign, malicious and ambiguous examples.
- Production monitoring, rate limiting and abuse prevention.
