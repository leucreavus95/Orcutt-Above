# Orcutt Above

Classroom points, avatars, shop, math arena, arcade and the Realm, for grades 6–12.

- `index.html` — the app
- `live.js` — Google sign-in for teachers, class code + PIN for students, and Firestore sync
- `realm-*.js` — the Realm game
- `student.js` — what students can wear, their saved look, and the avatar pictures; `student3d.js` — the 3D body and its swappable pieces
- `people2d.js` — flat drawings of the Realm's story people

## Adding clothes for the students

- A new color of something that exists: one line in `WEAR` in `student.js`.
- A new garment: a model in `models/student/<name>.glb` on the shared body's bones, then lines in `WEAR` with `m:'<name>'`.
- `firestore.rules` — database security rules (paste into Firebase console > Firestore Database > Rules, then Publish)

Hosted on GitHub Pages at orcuttabove.com (see `CNAME`), which redeploys automatically when `main` changes.

## Adding a Realm hero

The Realm shows only 3D champions, villagers and monsters. There are no painted or drawn characters in the repository, and none should be added.

- Name, rarity, role, skills and signature color go in `RL_ROSTER` in `realm-roster.js`.
- A champion comes into the game when his id is in `RL_CARD3D` there. He needs three models (`models/<name>-1..3.glb`),
  listed in `CHAMP` in `realm-fig3d.js` and `MODELS` in `realm3d.html`, and pictures of those models in `art/3d` for his cards.
- `RL_ART` in `realm-images.js` holds the simple skill effects used when the 3D figure can't play its own.
- A monster needs a line in `RL_MON3D` (`realm-images.js`) and `ENEMY` (`realm3d.html`), and its pictures in `art/3d`.
