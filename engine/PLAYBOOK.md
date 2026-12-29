# ApexNova Instagram autopilot playbook

Goal: keep Felix's Instagram (@apexnova_felix) posting 2 times a day with no human help.
Buffer limit is 10 scheduled posts. Slots (Africa/Lagos, +01:00): carousel 12:00, Reel 19:00.

## Engines (this folder)
- edcar.py: DARK carousel (midnight teal, yellow accents, chat bubble cards, matches the Reel style). Felix dislikes light or white backgrounds, never use them. `python3 edcar.py specs/NAME.json OUTDIR` makes slug-1..N.jpg (1080x1350). Spec keys: slug, kicker, title (lines), hl (one title line to highlight), sub, key, cta (html, wrap highlight in <em>), tips[{title,why,bad,good}], optional badlab/goodlab.
- STORY REELS (current Reel style, Felix loves the creative story style): engine/story/story.py + core.js + scenes.js (needs assets/ from engine/assets and Playwright with /usr/bin/google-chrome). `cd engine/story && python3 story.py CONCEPT OUT.mp4 [preview seconds]`, about 22s with sound. Formula: (1) 7s illustrated pain story with word captions, 'when you ___, it's not actually the ___ that ___ you'; (2) kinetic black pivot words 'what really loses you customers is ___'; (3) phone shows the problem then the fix with +enquiry chips; (4) CTA: FREE HOMEPAGE DEMO, a comment box types DEMO, DM bubble, Felix cutout. Magnet = free homepage demo, comment keyword DEMO. Existing concepts: push, battery, street, night, shop, queue, button, hours (all used by Dec 27). Carousel looks used: default, mirrored (reply), yellow ghost numbers (offer), flipped glow and yellow titles (budget). For every NEW Reel write a NEW concept: add an entry in the C dict in story.py (caps, pivot words, hl, bcaps, state one of confusing/slow/lost/notif/old, sfx, photo) and a new SC.<name>(t) scene in scenes.js built with ada() (character: forward-positive arm and leg angles, eyes, mouth, brow, blush, sweat) and the helpers there. Ideas not yet used: sticky note maze, wrong order at restaurant, lift button pressed 10 times, queue with no signs, umbrella inside out, lost keys, empty shelf shop, GPS wrong turn. Always preview frames (add seconds after OUT) then render, then look at frames. Pivot words must fit the width (measured automatically). Caption zone is y 1440 to 1750, keep scene art above it.
- chatreel.py (older, replaced by story Reels, do not use unless asked): POV chat Reel, about 19s with sound. `python3 chatreel.py specs/reel_NAME.json OUT.mp4`. Spec keys: slug, photo (assets/p1..p5_cut.png, one photo of Felix per Reel), key, title (2 lines), hl (words to highlight), chat[{who:them|me,t,pause}], fix (3 items), cta [[lines],[highlight words]].
- Needs: Chrome at /usr/bin/google-chrome, playwright, Pillow, numpy, ffmpeg, Inter fonts in /usr/share/fonts/opentype/inter.
- Media is hosted by pushing to this repo, public URL: https://raw.githubusercontent.com/akanbifelix/apexnova-media/main/<path> (check HTTP 200 with curl).

## Each run
1. Buffer: org 6ada58b658f0b1ef2d60a921, Instagram channel 6af1a18262b70b94b0cdea4e. list_posts status scheduled+sending, sorted by dueAt.
2. If 9 or 10 are scheduled, stop. Otherwise fill every missing day up to 10 posts, starting the day after the last scheduled post (never in the past).
3. For each missing day make ONE new carousel (12:00) and ONE new Reel (19:00) with NEW topics. Never reuse a topic already in carousels/ or reels/ or specs/. Spare ready topic: specs/tiny.json (key TEN, slug d-ten, already rendered style).
4. New topics: write new spec JSON files. Rotate styles every few weeks (new colours, new layout) so the feed does not feel the same. Keep Midnight Volt brand colours (#001820, #7185a9, #eef3f6, #e7fd2e) unless restyling.
5. Reshuffle: the first image of the first new post must differ from the first image of the previous set. Reels use a different cutout photo each time, one Felix photo per Reel, never on carousel slides.
6. Look at the rendered slides and 3 frames of each Reel before posting. Fix any overlap or cut off text.
7. git add, commit (message ends with the two attribution lines), push to main, curl each URL for HTTP 200.
8. Buffer create_post: schedulingType automatic, mode customScheduled, dueAt with +01:00. Reels: metadata {"instagram":{"type":"reel","shouldShareToFeed":true}}, assets [{"video":{"url":...}}]. Carousels: metadata type post, assets of images with altText.
9. Caption: simple words, NO dashes anywhere (no hyphen, no em dash), for carousels ends with "DM me KEY." and for story Reels ends with "Comment DEMO and I will build you a free homepage demo and send it to your DMs." then hashtags ending with #apexnova. Never mention Fiverr or Upwork.
10. Tell Felix briefly what was added.

## Rules
- No dashes in captions or slide text. Keep wording simple. No fake client stories or stats.
- Do not target a specific location in SEO or captions.
- Felix gave blanket permission for Instagram content. Do not ask, just do it.

## VOICEOVER (required on every story Reel)
Felix wants Reels that TALK. story.py now speaks every Reel with Kokoro neural TTS (voice am_michael): story captions, the pivot sentence, the biz line and the CTA line, all timed to the on-screen words.
Setup in a fresh session: `pip install kokoro-onnx soundfile --break-system-packages`, then download kokoro-v1.0.int8.onnx and voices-v1.0.bin from https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/ into /home/claude/tts/ as kokoro.onnx and voices.bin. For a new concept, add a pivot sentence to the PS dict in story.py whose words match the pivot chunks in order. Name new files reels/v-<concept>.mp4. Never publish a silent Reel.

## !!! CURRENT RULES, THESE OVERRIDE EVERYTHING ABOVE (changed Dec 23 2026) !!!
Felix says carousels are not performing. REELS ONLY from now on. Do NOT build or schedule carousels.
QUALITY (Dec 26 2026): every new Reel is built with the cinematic 3D engine in engine/cinema3d/stories, NOT engine/story, even if the task prompt names engine/story. See CINEMATIC 3D REELS at the end.
Cadence: 2 story Reels a day with a voiceover (see VOICEOVER and STORY REELS sections).
Slots (Lagos, +01:00): 09:00 morning Reel and 17:00 afternoon Reel.
Keep 10 scheduled posts in Buffer (5 days). Refill when 8 or fewer remain: build new story Reels (new concepts, never reuse), push to GitHub, verify HTTP 200, schedule the next free 09:00 and 17:00 slots, up to 10.
Every caption ends with the DEMO comment offer plus hashtags ending #apexnova. No dashes in captions.
Never delete a post unless sure of its id and type: check media type (video vs image) first.

## LAYOUT VARIETY (added Dec 23 2026, required)
Felix does not want every Reel to look the same after the story part. The engine now has 3 designs for each of the pivot words, the phone/business scene and the DEMO call to action (env LV="p,b,c", each 0 to 2). If LV is not set, story.py rotates through combos with engine/layout_counter.txt, so back to back Reels never share a design. Do not set LV to 0,0,0 for new Reels. Commit layout_counter.txt after each run.

## SKITS AND HOLIDAY REELS (added Dec 25 2026)
engine/story/skit.py + skit.js make multi scene Reels with several talking characters (Santa, elf, reindeer, shop owner, narrator), public domain music and name tags on captions.
`python3 skit.py NAME out.mp4 0` makes a preview sheet at /tmp/sheet_NAME.jpg, `python3 skit.py NAME out.mp4` renders. Add a skit = one entry in S (skit.py) plus K.<scene> functions (skit.js).
Christmas skits "merry" and "santa" were posted Dec 25 2026. Do not reuse them and do not make more Christmas Reels after Dec 26. For big days (New Year etc.) make a fresh skit in this style. Dialogue skits are also welcome in the normal rotation.

## CINEMATIC 3D REELS, THE NEW DEFAULT (added Dec 26 2026, OVERRIDES the flat story engine)
Felix wants every Reel in this quality: realistic 3D sets, proper 3D characters, soft film lighting, real motion. Same strategy: lead magnet story first, then the pitch, then DEMO. Do NOT make new Reels with the old flat engine (engine/story).
Engine: engine/cinema3d/stories
* person.js: 3D people. person({skinC, top, leg, hair 'bun' or 'short', male, shirt, apron}). Ada (yellow hoodie, bun) is the main character. G.pose({...}) sets hands, feet, lean, head, look, smile, open (mouth), brow, browIn, lid. G.walk(phase, stride) for walking.
* set_street.js (rain night, golden hour, or house: 1 for a front door), set_room.js (bedroom, office, restaurant or any room), set_hills.js (countryside crossroads).
* main.js: one DEF.<name> entry per Reel: pivot words A and B, phone screens a and b, chips, make() builds the set, story(t,T) animates, rest(t,T) is the background for the pitch part. Vary wm (drop, rise, slide, flip), pm (flip, spin, tumble) and cta (1 words, 2 FREE HOMEPAGE DEMO, 3 phone comment) so Reels do not look the same.
* film.py: S entry holds the voice lines, captions, Felix photo and mood, plus sound effects per story.
Setup in a fresh session: Kokoro voice as above, then mkdir -p /home/claude/street && cd /home/claude/street && npm init -y && npm i three@0.170.0 esbuild (newer three breaks the font loader), then ln -sfn /home/claude/street/node_modules node_modules inside engine/cinema3d/stories.
Use: bash build.sh main, then python3 film.py NAME pre (contact sheet at /tmp/pre_NAME.jpg, add seconds for exact moments), fix, then python3 film.py NAME /tmp/out.mp4 (about 20 minutes, resumes if stopped). Render ONE at a time, two at once runs out of memory and gives black frames. After rendering, look at a sheet of the whole video, not just the preview.
Name files reels/c3d-NAME.mp4. Check HTTP 200, then attach in Buffer with assets [{"video":{"url":...}}].
Used so far: night, umbrella, keys, gps, sticky, order, hours, street, kettle, menu, shelf, bell, lift, wobble. Never reuse. New Reels need a new story, and a new set or a clearly different use of a set.

## LIGHT, FACES AND PLACES (added Dec 29 2026, required)
Felix loves this style and wants characters in the Reels. The Dec 29 batch came out too dark and showed mostly the back of her head, so:
* Rooms must be bright enough to see her face and the room on a phone in daylight. roomLights now uses exposure 1.9. If a preview looks dim, raise ex for that story before rendering.
* Her face must be visible for most of the story part. Do not leave the camera behind her for more than one short beat.
* Change the place, wall colour and time of day from one Reel to the next. Do not put two plain room sets next to each other in the queue: mix in set_street and set_hills.
* Different people are welcome (person({male, apron, ...})): shop owner, customer, friend. Two characters in one scene is good.
* c3d-street.mp4 (rainy street, no character) is approved by Felix. Never delete or replace 3D posts already in the queue.

## FACEBOOK COPIES (added Dec 29 2026, required for every new Reel)
Facebook is posted from Felix's personal profile through his Chrome, and an upload there can be 3.8 MB at most. So for every new Reel also save a small copy:
ffmpeg -y -i reels/c3d-NAME.mp4 -c:v libx264 -preset medium -b:v 1250k -maxrate 2000k -bufsize 4000k -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart reels/fb/c3d-NAME.mp4
Check it is under 3.8 MB and push it with the main file.

## FACEBOOK AUTOPILOT (used by the "ApexNova Facebook autopilot" scheduled task)
Goal: every Instagram Reel in the Buffer queue is also scheduled on Felix's personal Facebook profile (Akanbi Felix) for the same moment. Never touch any Page (JMR EZ Rentals, JMR Stays, Bigler English Coaching belong to clients).
1. Buffer list_posts (status scheduled, sort dueAt asc) gives NAME (from the video file, drop any -v2), caption and time.
2. In Chrome open https://www.facebook.com/professional_dashboard/content_calendar/ and see which of those slots already hold a Reel. The calendar runs on London time: Lagos 09:00 shows as 08:00, Lagos 17:00 as 16:00. Skip slots that are filled, so nothing is posted twice.
3. For each empty slot, soonest first: copy reels/fb/c3d-NAME.mp4 into the session folder, open https://www.facebook.com/reels/create/ in the front tab, wait 7 s, find "video file input (hidden)", file_upload it (origin https://www.facebook.com). Check the profile picture is ApexNova.
4. Click the caption box, type the caption on one line with no dashes, end with a space, wait 20 s, take a screenshot and check video and caption are both there.
5. Next, then Schedule (bottom left, NOT Post), set the date (like 29 Dec 2026), Tab, set the time (08:00 or 16:00 London), pick it in the list, Done. Take a screenshot: the bottom left must show the right date and time and the blue button must say Schedule Post. Only then click it. Never click a button that says Post.
6. Wait 10 to 20 s for "Your post is scheduled". Take fresh screenshots for coordinates, the window height changes (559 or 621).
7. If Chrome stops answering: read the tabs again, use the front tab, try again up to 3 times. If it still fails or Chrome is not connected, stop and say plainly how many Facebook slots are filled and until which day.
