# Flags of the World

A spaced-practice flag trainer. Instead of showing you all 250 flags at once, it unlocks them a few at a time, quizzes you on the ones you've seen, and opens up new flags and subregions as your scores improve.

![Home page with overall progress, region navigation, and the Eastern Asia subregion](docs/images/1-top-of-page.png)

## How it works

- **Regions and subregions.** Flags are grouped into six regions (Asia, Europe, Americas, Africa, Oceania, Antarctic), each split into subregions such as Eastern Asia or South America.
- **Unlock gradually.** You can always open the first subregion of a region. After that, you earn more flags in a subregion, and new subregions in a region, by reviewing the flags you already have.
- **Review to level up.** Each flag keeps a score (correct out of attempts). The app tells you when you're blocked and what to do next, for example "review 75% of this subregion's countries to level 3."
- **Learn the context.** Each flag card can show the country's capital, languages, area, and bordering countries (as emoji flags).
- **Progress is saved** to a Firebase Realtime Database, so it persists between sessions.

## Screenshots

**Unlocking new flags.** Newly unlocked flags are introduced one at a time with their key facts.

![New flags unlocked modal showing Belgium with capital, area, languages, and borders](docs/images/5-new-flags.png)

**Reviewing.** Multiple-choice quizzes draw from the flags you've unlocked, for one subregion or a whole region.

![Quiz modal asking to identify the flag of Suriname](docs/images/4-quiz.png)

**Tracking progress.** Each subregion shows how many flags are unlocked, your review record, and what's needed to unlock more.

![Northern Europe subregion with per-flag scores and locked flags](docs/images/3-progress-view.png)

**Browsing.** Turn off details and names to use the gallery as a self-test, and adjust the flag size.

![South America flag gallery with names only](docs/images/2-flag-gallery.png)

## Tech stack

Vue 2 with TypeScript (class components), Vuex for state, and Firebase for storage. Flag images are local SVGs in `src/images/svg/`.

## Development

```
yarn install
yarn serve    # dev server with hot reload
yarn build    # production build to dist/
```
