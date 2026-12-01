# Portraits for the Discovery Wall

Only add images that are in the **public domain** (for example, paintings and
photographs old enough that their copyright has expired, from Wikimedia Commons).
Never use AI-generated or invented portraits of real people.

For each image:

1. Save it here, e.g. `leeuwenhoek.jpg` (about 300 × 375 px is plenty).
2. In `src/data/history.js`, set that entry's `portrait`:

   ```js
   portrait: {
     src: 'portraits/leeuwenhoek.jpg',
     credit: 'Jan Verkolje, c. 1680',
     license: 'Public domain',
     sourceUrl: 'https://commons.wikimedia.org/wiki/File:...'
   },
   ```

No authentic portrait of Robert Hooke is known to survive, so his entry has none.
