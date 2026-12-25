ANAND KUMAR, PORTFOLIO

To see it: double-click index.html. It needs no installing and no build step.

TO CHANGE THE TEXT
Open data.js in Notepad or VS Code, edit, save, and refresh the page.
It is the only file you need to touch. Everything else adjusts by itself.
  - Copy a whole { ... } block to add a job, project or skill.
  - "model" picks the small 3D object for an entry. The full list is at the top of data.js.
    Leave it out and one is picked from the title.
  - If the page is blank after an edit, look in data.js for a missing comma, quote or bracket.
  - Paste a live or GitHub address into "link" and a "View project" link appears on that card.

TO CHANGE THE PHOTOS
  - portrait.png  the large photo, with a transparent background
  - photo.jpg     the small round one in the top bar
  - share.jpg     the picture people see when the link is shared (1200 x 630)

TO PUT IT ONLINE
Upload everything in this folder to any host: Netlify, GitHub Pages or your own server.
Then open index.html, find "og:image" and put your full web address in front of share.jpg,
for example https://your-site.com/share.jpg. WhatsApp and LinkedIn need the full address.

GOOD TO KNOW
  - The 3D is drawn live by engine.js and models.js. No libraries are used.
  - People who ask their device for less movement get still pictures instead.
  - If a device cannot draw 3D, the page shows a flat version by itself.
    To see that version, add ?flat to the end of the address.
  - The two fonts come from Google Fonts, so the first visit needs internet.
