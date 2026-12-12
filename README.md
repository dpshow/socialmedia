# D&P Social Review

Monthly review page for The Dog & Pony Show social posts: https://dpshow.github.io/socialmedia/

- `posts.js` holds every month and post (slides, caption, hashtags). Add a month by appending to `MONTHS`.
- Full-size art goes in `assets/<folder>/`; run `tools/build-previews.sh <folder>` to make the web previews and thumbnails.
- Carousel zips live in `assets/downloads/`.
- Status, caption edits and notes/tickets: in each browser until the reviewer signs in with an e-mail link; then they are shared live through Firestore in the Firebase project `dpshow-survey` (`socialReviewPosts`, `socialReviewTickets`). Who may sign in: `isSocialReviewer()` in `dp-survey/firestore.rules` (keep `REVIEWERS` in `review-store.js` in sync).
- Fonts (Big Shoulders, Onest, SIL OFL) are self-hosted in `assets/fonts/`.

## Adding a month from the Google Doc

1. Add the month to `MONTHS` in `posts.js` with every post's title, subtitle, caption and hashtags.
2. List each slide as `[null, "what the slide will show"]` while the art is not made. The page shows it as "Artwork in progress", and publishing stays off until every slide has art.
3. When a piece is ready, put the file in `assets/<folder>/`, run `tools/build-previews.sh <folder>`, and replace `null` with the file name.
4. Portuguese reading text goes in `posts-pt.js` (optional; missing text falls back to English).
