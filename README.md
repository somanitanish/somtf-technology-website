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

## Notes

- All contact links and the inquiry form point to `contact@somtftechnology.com`.
- Because this is a pure HTML/CSS static site, submitting the contact form opens the visitor's default email client (`mailto:`). You can connect a form backend (such as Formspree, Netlify Forms, or your own server endpoint) later by updating the `<form action="...">` attribute.
