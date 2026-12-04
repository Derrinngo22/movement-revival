# Movement Revival — Plan (v2, restart)

**Goal:** Help athletes quickly understand an injury and how to rehab and prevent it.
**Audience:** Me and other athletes. Free to run.

## MVP (v1)
1. **Body map:** front and back views. Tap a region to see its injuries.
2. **Body part screen:** the injuries for that region, in A–Z order.
3. **Injury screen:** summary, symptoms, causes, red flags ("see a doctor if…"), rehab phases, prevention, related sports, image.
4. **All injuries:** an A–Z list with search.
5. **Add/edit injury (admin only):** type a name and pick body parts, then press **"AI draft"** to have Claude fill in the fields. Review and edit, then save.
6. **Disclaimer:** not medical advice. Shown on first launch and in the injury screen footer.

## Later (backlog)
- User accounts: "my injuries" and a rehab progress tracker (pain score, exercises done).
- Guided self-diagnosis: answer symptom questions to get likely injuries.
- Exercise library with images/GIFs, linked from rehab phases.
- Play Store release.

## Body regions
head, neck, shoulder, upper arm, elbow, forearm, wrist, hand, chest, upper back,
lower back, abs/obliques, hip, glute, groin, thigh (quad/hamstring), knee, shin/calf, ankle, foot.

## Stack
- **App:** Expo (React Native + TypeScript) with Expo Router. One codebase for Android, iOS (through Expo Go) and web.
- **API:** Expo Router API routes. Fallback if those are painful: a small Hono server.
- **DB:** SQLite through Node's built-in `node:sqlite` (no native modules to compile on the VM). Images are stored as files, not in the database.
- **AI:** Claude API, called only from the server. The API key never ships in the app.
- **Hosting:** Oracle Always Free VM running Node, behind Caddy for HTTPS.
- **Distribution:** web on the VM, Android APK through EAS (free tier), iOS through Expo Go.

## Data model
- `injuries`: id, slug, name, summary, symptoms, causes, red_flags, rehab (JSON phases), prevention, sports, image_path, created_at, updated_at
- `body_parts`: id, slug, name, view (front/back)
- `injury_body_parts`: injury_id, body_part_id

## Milestones
1. ✅ Scaffold Expo app, DB schema, seed the body regions.
2. ✅ Injury list and injury screens (read-only) with 3–5 seed injuries.
3. ✅ Body map SVG with tappable regions.
4. ✅ Admin form + AI draft.
5. Deploy to the Oracle VM and build the Android APK.
6. Content: reach 30+ injuries, then make it look nice.

## Old code
The Flask/React v1 was removed in milestone 1. Its database held only test rows. It's still in git history (commit `5630b46`).
