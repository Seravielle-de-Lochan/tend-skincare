# Tend

A gentle, voice-guided skincare journal. Choose a place to restore, then give it a little attention each morning and evening. Missed days never take anything away.

![The glasshouse in Olive Grove, lighthouse in Sea Mist, windmill in Apricot, observatory in Midnight Iris and sailboat in Wild Lilac](tend-themes.png)

## Start

Serve the repository root as a static website. No build, account, API key or paid voice service is required. For local development, run the following command from the folder containing `index.html`.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8000/). For phone use, host the same files on HTTPS. For GitHub Pages, select the main branch and the root folder as the publishing source. Keep the entire `ocr/` directory together. Opening the HTML as a local file can prevent scanning and voice features from working.

## Make it yours

- In **Personalise**, enter a display name and optional names for each guide. Pick Olive Grove, Wild Lilac, Sea Mist, Apricot or Midnight Iris. The landscape changes colour too.
- In **Voice lines**, select morning or evening and a step or the completion message. Upload a recording you have permission to use, up to 12 MB. MP3 is a good starting point. Preview or remove it here. Unrecorded lines use the default device voice. A product recording takes precedence when that product is the only eligible choice for the step. Renaming a step changes which recording it uses.
- Use **Edit routine** to set up full and low-energy lists. **Schedule** supports weekdays and alternate days. Products can have their own schedules and a two-week introductory reminder. Optional introduction dates must be at least seven days apart.
- In **Products**, scan a label, paste the name, browse 12 reference profiles or type a product. Check the product, formula and schedule against the packaging. Ingredient references are educational and cannot predict how a particular product will affect your skin.
- Start the guide and wait for “Listening”. Say “done”, “next”, “skip”, “what’s this for?”, “repeat”, “undo” or “stop”. Recognition is in English. “Next” previews a step. “Done” checks it. Browsers differ in speech support. You can also tap the steps, type a check-in or listen without a microphone.

## Your restoration

Choose the glasshouse, lighthouse, windmill, observatory or sailboat. Each has six illustrated stages. The first completion of each morning and evening on your local calendar earns a repair, including a short routine. Correcting a journal entry preserves the repair. Changing projects keeps each build intact. After the sixth repair, keep collecting starlight or switch projects. The animations respect reduced motion.

## Storage and privacy

The shelf starts empty. Data belongs to the browser profile on the current website. People sharing a browser profile can see each other's entries. There is no server account or automatic sync. Use **Journal → Export backup** before moving devices or clearing site data. Backups include names, schedules, preferences, journal entries, repair progress, ingredients and any saved photo thumbnails. Keep them private. Audio files are stored separately in IndexedDB and excluded from backups. Keep original recordings to reattach them after a restore.

Label recognition uses the available device text detector and bundled Tesseract.js assets. Photos stay on the device. Optional [Open Beauty Facts](https://world.openbeautyfacts.org/) lookup sends barcode numbers or product words only and starts off. Its community data is provided under ODbL and coverage varies. Browser speech services can process speech remotely. For a fully manual routine, leave voice control off. Never commit personal backups, keys or recordings to a public repository.

## Development

The app uses plain HTML, CSS, JavaScript and SVG. The theme variables are in `style.css`, artwork and repair layers in `scenes.js`, guide and clip logic in `personalise.js`, and completion tracking in `app.js`. The other modules handle scheduling, backups, the product shelf, label recognition and ingredient references. The OCR folder contains third-party Tesseract.js, core and English language assets with their licence and notices.

For the optional end-to-end check, install the Python Playwright package and its Chromium browser, then run `python tests/test_app.py` from the repository root. The test uses a temporary localhost server and synthetic audio. Live microphone permissions and physical camera behaviour require device testing.

Version 1 focuses on skincare. Workout tracking is planned for version 2.
