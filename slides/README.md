# MedConnect presentation

Serve this directory with `python3 -m http.server 8000 --directory slides` from the repository root. Open <http://localhost:8000/> and use the arrow keys to navigate. Press **S** for speaker notes. On slide 5, focus the code pane or hover over it to scroll. The last slide starts the supplied video muted. Its controls let you replay or enable sound.

Use <http://localhost:8000/?print-pdf> in Chrome to regenerate the seven-page submission PDF. Enable background graphics and use no margins. The PDF uses a code excerpt and a still from the closing video.

Import the GitHub repository into a separate Vercel project, set its Root Directory to `slides`, and set its Production Branch to `presentation/medconnect-slides`. Vercel deploys from GitHub when that branch receives a push. The included configuration serves the directory as a static site. Reveal.js and all presentation media are bundled with the deck.

The speaker notes are timed for a solo presentation of about 4:45. The booking screenshots are from the isolated local classroom demo. The title slide’s logo and QR code open the live project, and slide 3 links to its live demo. The closing video is centered at its native 940 × 576 size.
