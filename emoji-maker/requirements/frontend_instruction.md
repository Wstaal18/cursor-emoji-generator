# Project Overview
Use this guide to build a web app where users can give a text prompt to generate emoji using model hosted on Replicate.

# Feature Requirements
- We will use Next.js, Shadcn, Lucid, Supabase, Clerk
- Create a form where users can put in prompt, and clicking on button that calls the replicate model to generate emoji
- Have a nice UI & animation when the emoji is blank or generating
- Display all the images ever generated in grid
- Wehn hover each emoji img, an icon button for download, and an icon button for like should be shown up

# Relevant Docs
Set the REPLICATE_API_TOKEN environment variable

export REPLICATE_API_TOKEN=<paste-your-token-here>

Visibility

Copy
Learn more about authentication

Install Replicate’s Node.js client library

npm install replicate

Copy
Learn more about setup
Run fofr/sdxl-emoji using Replicate’s API. Check out the model's schema for an overview of inputs and outputs.

import { writeFile } from "fs/promises";
import Replicate from "replicate";
const replicate = new Replicate();

const input = {
    prompt: "A TOK emoji of a man",
    apply_watermark: false
};

const output = await replicate.run("fofr/sdxl-emoji:dee76b5afde21b0f01ed7925f0665b7e879c50ee718c5f78a9d38e04d523cc5e", { input });

// To access the file URLs:
console.log(output[0].url());
//=> "https://replicate.delivery/.../output_0.png"

// To write the files to disk:
for (const [index, item] of Object.entries(output)) {
  await writeFile(`output_${index}.png`, item);
}
//=> output_0.png written to disk

Copy
Learn more

# Current File Structure
cursor-emoji-generator
├─ .git/
├─ .gitattributes
└─ emoji-maker/
   ├─ .next/                      (build output)
   ├─ app/
   │  ├─ favicon.ico
   │  ├─ globals.css
   │  ├─ layout.tsx
   │  └─ page.tsx
   ├─ components/
   │  └─ ui/
   │     ├─ button.tsx
   │     ├─ card.tsx
   │     └─ input.tsx
   ├─ lib/
   │  └─ utils.ts
   ├─ node_modules/               (dependencies)
   ├─ public/
   │  ├─ file.svg
   │  ├─ globe.svg
   │  ├─ next.svg
   │  ├─ vercel.svg
   │  └─ window.svg
   ├─ requirements/
   │  └─ frontend_instruction.md
   ├─ components.json
   ├─ eslint.config.mjs
   ├─ next.config.ts
   ├─ package-lock.json
   ├─ package.json
   ├─ postcss.config.mjs
   ├─ README.md
   └─ tsconfig.json

   # Rules 
   - All new components should go in /components and be named like example-component.txt unless otherwise specfied
   - All new pages go in /app

# App Setup Notes (added)
- Create a `.env.local` in `emoji-maker` with `REPLICATE_API_TOKEN=...`.
- API route: `app/api/generate/route.ts` expects `{ prompt: string }` and returns `{ urls: string[] }`.
- The main page `app/page.tsx` renders:
  - Header, prompt input, Generate button.
  - Loading placeholder while generating.
  - A responsive grid of generated images with hover actions (Like, Download).
- Persistence: images and likes are saved to `localStorage` keys `emoji_images` and `emoji_likes`.