# D&P Social Review

Monthly review page for The Dog & Pony Show social posts: https://dpshow.github.io/socialmedia/

- `posts.js` holds every month and post (slides, caption, hashtags). Add a month by appending to `MONTHS`.
- Full-size art goes in `assets/<folder>/`; run `tools/build-previews.sh <folder>` to make the web previews and thumbnails.
- Carousel zips live in `assets/downloads/`.
- Status, caption edits and notes/tickets: in each browser until the reviewer clicks **Connect GitHub**; then they are shared as issues in the private repo `dpshow/socialmedia-review` (see `review-store.js`). Each reviewer needs write access to that repo and a fine-grained token limited to it with Issues: read and write.
- Fonts (Big Shoulders, Onest, SIL OFL) are self-hosted in `assets/fonts/`.
