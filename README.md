# SOMTF Technology Private Limited — Landing Page

A simple, responsive landing page built with **pure HTML and CSS** (no frameworks, build tools, or JavaScript required).

## Files

- `index.html` — Semantic HTML5 landing page featuring company branding, navigation, service divisions (A, B, and C), engagement process, FAQ accordion, contact form, and footer.
- `styles.css` — Responsive CSS stylesheet with modern B2B styling, grid layouts, sticky header, pure CSS mobile menu, and dark/light section rhythm.

## How to Preview

Double-click `index.html` to open it directly in any web browser, or serve the folder locally:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Live Domain

Connected to: **https://www.somtftechnology.com**

## Notes

- All email links (`contact@somtftechnology.com`) and the Contact Us form open the visitor's default email client with pre-filled subject and message fields.
- To connect a server-side form backend (such as Formspree, Netlify Forms, or your own API endpoint) later, update the `<form action="...">` attribute and remove the `mailto:` submit handler in `index.html`.
