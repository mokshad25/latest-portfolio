# Paste this into Claude Code (run it from your portfolio repo root)

I've added a new projects section to this repo:
- `components/ProjectsZoom.tsx` is a self-contained React client component ("portfolio zoom"). Tiles fly in, the camera zooms into each of 5 main projects one by one, then it pulls out to show the full grid.
- `public/projects/*.jpg` holds 13 cover images (1440×900) that the component uses.

Please integrate it into my existing site:

1. Look at the project structure first. Is it the App Router (`app/`) or the Pages Router (`pages/`)? Is it TypeScript? Where do components live (`components/`, `src/components/`, `app/_components/`)? Move `ProjectsZoom.tsx` to the folder the repo uses. If the repo uses JavaScript, convert the file to `.jsx`. Keep the `"use client"` directive.
2. Find my current Projects/Work section on the home page. Replace it with `<ProjectsZoom />`, or render it directly above or below that section if replacing would break something. Tell me which you did. Keep the section id `projects` so the nav links still work. If there's an existing `#projects` anchor, merge it so there's only one id.
3. Fonts: the component uses "Inter Tight" and "JetBrains Mono". If the site already loads fonts with `next/font`, add these two there (or swap them for the site's existing fonts so it matches) and pass the font family through. Don't add a second way of loading fonts.
4. If the repo uses Tailwind, leave the inline styles as they are. They're deliberate for the animation math (the 1440×900 stage is scaled to fit its container).
5. Projects: update `PROJECTS` and `MAIN` in the component with my real projects, taken from wherever the site keeps its project data (a data file, MDX or constants). If a project has a case-study page or a GitHub link, set its `href` so the hero title becomes a link. Keep exactly 5 entries in `MAIN`, because they're the tiles in the cross around the centre of the grid.
6. Make sure nothing else on the page breaks: no hydration warnings, the section is full width and has no horizontal scrollbar, and it still works on mobile (it scales down; on small screens the hero text gets small, which is fine).
7. Run `npm run build` (or the repo's build/lint command) and fix any type or lint errors.
8. Don't commit. Show me the diff and tell me how to preview it locally.

Notes on how it works, so you don't refactor it wrongly:
- The camera is a single CSS transform on the world container: `translate(center) scale(s) translate(-x,-y)`. Timing is a `setTimeout` timeline in `run()`.
- It starts when the section is 35% in view (IntersectionObserver) and loops only while it's in view.
- It respects `prefers-reduced-motion` by showing the grid with no animation.
- The props are `holdMs` (how long each project stays on screen, default 2400) and `loop` (default true).
