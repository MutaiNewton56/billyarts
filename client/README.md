# client/: billyarts website & studio

React 19 + React Router 7 + Vite + Tailwind 4. In development, `/api` and `/uploads` are proxied to
the server on port 5000 (see `vite.config.js`).

```
src/
├── main.jsx · App.jsx        entry + all routes
├── api/                      axios instance (client.js) + every server call (index.js)
├── context/AuthContext.jsx   signed-in user, login/register/logout
├── config/site.js            contact details, WhatsApp, M-Pesa
├── components/
│   ├── layout/               SiteLayout (header, footer, WhatsApp button), Cursor
│   └── ui/                   Calendar, Choices, Stepper, Toggle, FormGroup, SuccessDialog, Icons
├── hooks/                    useReveal (scroll animations), useDraft (saves forms), useTitle
├── pages/                    Home, Pricing, Commission, Booking, Login, Account, NotFound
│   └── studio/               Billy's dashboard: layout, Overview, Requests, RequestDrawer,
│                             StudioCalendar, DaySheet, GalleryManager, whatsapp.js (message wording)
├── styles/                   tokens.css (brand), base, home, forms, pricing, app
└── utils/                    dates, format (money, WhatsApp links), images (resize before upload), storage
```

| Route | Page |
| --- | --- |
| `/` | Home + gallery |
| `/pricing` | Price list |
| `/commission` | Request a drawing (`?size=A3&subjects=2` pre-selects) |
| `/booking` | Book a shoot (`?package=wedding-gold` pre-selects) |
| `/login` | Sign in / create account (`?mode=register`, `?next=/studio`) |
| `/account` | Client's requests |
| `/studio/*` | Billy's dashboard (admin only) |

**Styling:** the design system is hand-written CSS in `src/styles/` (class names like `.btn`, `.shell`,
`.card`). Tailwind is available too, with brand colours as utilities: `bg-ink`, `text-brass`, `font-display`.
