# NABRAS | نَبْراس

**Your Digital Safety Companion** — a privacy-first awareness tool for understanding warning signals in links, messages, job offers and shopping offers.

## Current version

- Responsive Arabic/English interface.
- Working browser-side checker with a dedicated, tested analysis module.
- URL parsing for explicit URLs and bare domains.
- Detection of URL shorteners, non-HTTPS links, IP destinations, suspicious user-info, punycode/international domains, executable downloads, lookalike brand domains, unusual ports and redirect parameters.
- Context rules for urgency, credential requests, payment pressure, job fees, generic job email providers, extreme discounts and restrictive refund claims.
- Explainable findings, indicator score, severity grouping and copyable report.
- Clear/reset controls and keyboard shortcut (Ctrl/Command + Enter).
- No account, server, external API call or automatic link opening.

## Important limitations

NABRAS is an educational heuristic checker, not a production malware scanner or live reputation service. The score aggregates local indicators; it is not a probability that fraud or malware exists. False positives and false negatives are possible. The checker does not visit URLs, inspect page contents, verify ownership, scan downloaded files or query live threat intelligence.

Never enter passwords, payment details, one-time codes or sensitive personal data. Verify important claims through an official channel found independently.

## Run locally

Open \`index.html\` in a modern browser. No build step or package installation is required.

## Validation

\`\`\`bash
node --check app.js
node --check analyzer.js
node --test tests/*.test.js
\`\`\`

GitHub Actions runs the same checks on pushes and pull requests.
