<template>
  <div class="page">
    <header class="hero">
      <div class="hero-text">
        <div class="eyebrow">A spaced-practice flag trainer</div>
        <h1>Flags of the World</h1>
        <p class="hero-sub">
          Unlock flags a few at a time, review them to build your score, and work your way across every region.
        </p>
        <div class="overall">
          <div class="bar"><div class="bar-fill" :style="{ width: overallPct + '%' }"></div></div>
          <div class="overall-label">
            <b>{{ totalUnlockedAll }}</b> of {{ allCountries.length }} flags unlocked
            <span class="dot">·</span>
            <b>{{ completedSubregions }}</b> subregions complete
          </div>
        </div>
      </div>

      <div class="toolbar">
        <label class="toggle">
          <input type="checkbox" v-model="showDetails" />
          <span class="switch"></span>
          Details
        </label>
        <label class="toggle">
          <input type="checkbox" v-model="showNames" />
          <span class="switch"></span>
          Names
        </label>
        <label class="size">
          Flag size
          <input type="range" min="6" max="20" v-model="flagSize" />
        </label>
      </div>
    </header>

    <nav class="region-nav">
      <a v-for="region in regions" :key="region.name" :href="'#' + stubInner(region.name)" class="region-link">
        {{ region.name }}
        <span class="region-link-count">{{ unlockedIn(region.name) }}/{{ getCountries(region.name).length }}</span>
      </a>
    </nav>

    <main class="content">
      <section v-for="region in regions" :key="region.name" class="region" :id="stubInner(region.name)">
        <div class="region-header">
          <h2>{{ region.name }}</h2>
          <button
            class="btn-secondary"
            :disabled="unlockedIn(region.name) === 0"
            @click="takeQuiz(region.name)"
          >
            Review region
          </button>
        </div>

        <div
          :id="stubInner(subregion)"
          v-for="subregion in sortSubregions(region.subregions)"
          :key="subregion"
          class="subregion"
          :class="{ 'subregion-locked': getUnlockedCountries(subregion).length === 0 }"
        >
          <template v-if="getUnlockedCountries(subregion).length > 0">
            <div class="subregion-header">
              <div>
                <h3>
                  {{ subregionLabel(subregion) }}
                  <svg v-if="!hasLockedCountries(subregion)" class="star" viewBox="0 0 24 24" aria-label="Complete">
                    <path d="M12 2l2.9 6.6 7.1.7-5.4 4.8 1.6 7L12 17.3 5.8 21l1.6-7L2 9.3l7.1-.7z" />
                  </svg>
                </h3>
                <div class="stats">
                  <div class="mini-bar">
                    <div
                      class="mini-bar-fill"
                      :class="{ complete: !hasLockedCountries(subregion) }"
                      :style="{ width: (100 * totalUnlocked(subregion)) / getCountries(subregion).length + '%' }"
                    ></div>
                  </div>
                  <span>{{ totalUnlocked(subregion) }} / {{ getCountries(subregion).length }} unlocked</span>
                  <span class="dot">·</span>
                  <span>{{ numSuccesses(getCountries(subregion)) }} correct of {{ totalReviews(subregion) }} reviews</span>
                </div>
              </div>

              <div class="actions">
                <div v-if="hasLockedCountries(subregion) && unlockFlagsDisabled(subregion).value" class="hint">
                  {{ unlockFlagsDisabled(subregion).message }}
                </div>
                <button
                  v-if="hasLockedCountries(subregion)"
                  class="btn-secondary"
                  :disabled="unlockFlagsDisabled(subregion).value"
                  @click="unlockFlags(subregion)"
                >
                  Unlock flags
                </button>
                <button @click="takeQuiz(subregion)">Review</button>
              </div>
            </div>

            <div class="countries-container">
              <div
                v-for="country in sortCountries(getCountries(subregion))"
                :key="country.name"
                class="country"
                :class="{ locked: !country.isUnlocked }"
                :style="{ width: flagSize + 'vw' }"
                @mouseover="setHoveredAlpha3(country.alpha3Code)"
                @mouseleave="setHoveredAlpha3('')"
              >
                <div class="flag-frame">
                  <div
                    v-if="country.isUnlocked && getBgImage(country)"
                    class="flag-img"
                    :style="{ backgroundImage: getBgImage(country) }"
                  ></div>
                  <div v-else class="flag-placeholder">
                    <svg v-if="!country.isUnlocked" viewBox="0 0 24 24" class="lock">
                      <rect x="5" y="11" width="14" height="10" rx="2" />
                      <path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" />
                    </svg>
                    <span v-else>No image</span>
                  </div>
                </div>

                <div v-if="showNames" class="country-name">{{ unstubInner(country.name) }}</div>

                <div v-if="showDetails" class="details">
                  <template v-if="country.isUnlocked">
                    <div class="facts">
                      <span class="label">Capital</span><span>{{ country.capital }}</span>
                      <span class="label">Language</span><span>{{ getLanguagesRender(country) }}</span>
                      <span class="label">Borders</span><span>{{ getBordersRender(country) }}</span>
                      <span class="label">Score</span>
                      <span><span class="score-pill">{{ country.numCorrect }} / {{ country.numAttempts }}</span></span>
                    </div>
                  </template>
                  <div v-else class="locked-note">Not yet unlocked</div>
                </div>
              </div>
            </div>
          </template>

          <template v-else>
            <div class="locked-row">
              <svg viewBox="0 0 24 24" class="lock small">
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" />
              </svg>
              <h3>{{ subregionLabel(subregion) }}</h3>
              <span class="locked-count">{{ getCountries(subregion).length }} flags</span>
              <span v-if="unlockSubregionDisabled(subregion)" class="hint">
                Complete the open subregions in {{ region.name }} to unlock this one.
              </span>
              <button :disabled="unlockSubregionDisabled(subregion)" @click="unlockFlags(subregion)">
                Unlock subregion
              </button>
            </div>
          </template>
        </div>
      </section>
    </main>
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from "vue-property-decorator";
import { getRandom, unstub, stub } from "@/App.vue";
import { ref, set } from "firebase/database";
import { Getter, Mutation, State } from "vuex-class";
import { Country, QuizQuestionIndices } from "@/interfaces";
import * as d3 from "d3";
import { flagBackground } from "@/flags";

const fillWithRandomIndices = (arr, targetLen, poolLen, cannotInclude?) => {
  while (arr.length < targetLen) {
    const r = getRandom(0, poolLen);
    if (!arr.includes(r) && (cannotInclude ? r !== cannotInclude : true)) {
      arr.push(r);
    }
  }
};

const generateQuizIndices = (pool: any[], maxNum: number, pickedIndices = []): QuizQuestionIndices[] => {
  const unlockedCountries = pool.filter((c) => c.isUnlocked);

  let indices = [];
  if (pickedIndices.length > 0) {
    indices = pickedIndices;
  } else {
    const targetLen = Math.min(unlockedCountries.length, maxNum);
    fillWithRandomIndices(indices, targetLen, unlockedCountries.length);
  }

  const result = indices.map((i, j) => {
    let wrongAnswerIndices = [i];

    if (unlockedCountries.length < 4) {
      wrongAnswerIndices = indices.slice(0);
      //   wrongAnswerIndices.splice(j, 1);
    } else {
      // huh...not sure why was passing 3 as tgt length...
      fillWithRandomIndices(wrongAnswerIndices, 4, unlockedCountries.length, i);
    }

    const answerIndices = wrongAnswerIndices.map((i) => {
      const country = unlockedCountries[i];
      return pool.findIndex((x) => x.name === country.name);
    });

    const c = unlockedCountries[i];
    const countryIndex = pool.findIndex((x) => x.name === c.name);

    return {
      countryIndex: countryIndex,
      answerIndices: answerIndices,
      subregion: c.subregion,
    };

    // TODO: scramble them
  });

  return result;
};

export const REGIONS = [
  {
    name: "Asia",
    subregions: ["Central Asia", "Western Asia", "South-Eastern Asia", "Eastern Asia", "Southern Asia"],
  },
  {
    name: "Europe",
    subregions: [
      "Western Europe",
      "Northern Europe",
      "Central Europe",
      "Eastern Europe",
      "Southeast Europe",
      "Southern Europe",
    ],
  },
  {
    name: "Americas",
    subregions: ["Caribbean", "Central America", "South America", "North America"],
  },
  {
    name: "Africa",
    subregions: ["Middle Africa", "Western Africa", "Northern Africa", "Eastern Africa", "Southern Africa"],
  },
  {
    name: "Oceania",
    subregions: ["Australia and New Zealand", "Micronesia", "Melanesia", "Polynesia"],
  },
  {
    // Countries in the dataset with an empty subregion are the Antarctic territories
    name: "Antarctic",
    subregions: [""],
  },
];

// Definitely tinker -- a lot of subregions have less than 15 flags
const UNLOCK_COUNTRIES_RULES = {
  NUMBER_REVIEWS: [0, 6, 15, 25, 40, 60, 80, 100, 120, 160, 200],
  LEVEL_OF_COMPETENCE: [0, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6],
};

export const NEW_FLAGS_AMOUNT = 3;

@Component({
  components: {},
})
export default class MyFlagsComponent extends Vue {
  @Getter subregionCountries: any[];
  @Prop() db: any;
  @Mutation setQuizIndices: (indices: QuizQuestionIndices[]) => void;
  @Mutation setQuizPool: (countries: any[]) => void;

  @Mutation setHoveredAlpha3: (x: string) => void;
  @State hoveredAlpha3: string;

  showDetails = true;
  showNames = true;
  flagSize = 12;

  regions = REGIONS;
  countriesForMap = [];

  worldMapData = null;

  get allGeoms() {
    if (!this.worldMapData) return [];
    // @ts-ignore
    return topojson.object(this.worldMapData, this.worldMapData.objects.countries).geometries;
  }

  getBgImage(country) {
    return flagBackground(country);
  }

  subregionLabel(subregion: string) {
    return subregion || "Antarctic Territories";
  }

  unlockedIn(name: string) {
    return this.getCountries(name).filter((c) => c.isUnlocked).length;
  }

  get totalUnlockedAll() {
    return this.allCountries.filter((c) => c.isUnlocked).length;
  }

  get overallPct() {
    return this.allCountries.length ? (100 * this.totalUnlockedAll) / this.allCountries.length : 0;
  }

  get completedSubregions() {
    return this.subregionCountries.filter((s) => s.countries.length > 0 && s.countries.every((c) => c.isUnlocked))
      .length;
  }

  mounted() {
    d3.json("countriesForMap.json").then((data) => {
      // console.log("all countries", data);
      this.countriesForMap = data;
    });

    d3.json("world-110m2.json").then((data) => {
      this.worldMapData = data;
      console.log("world map data", data);
    });
  }

  numberWithCommas(x: number) {
    return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  stubInner(x: string) {
    return stub(x);
  }

  unstubInner(x: string) {
    return unstub(x);
  }

  takeQuiz(region: string) {
    const pool = this.getCountries(region);
    const quiz = generateQuizIndices(pool, 5);
    // console.log("new quiz", quiz);
    this.setQuizIndices(quiz);
    this.setQuizPool(pool);
  }

  unlockFlags(subregion: string) {
    // console.log("Unlock!", subregion);
    const lockedCountries = this.getCountries(subregion).filter((c) => !c.isUnlocked);
    let indices = [];
    if (lockedCountries.length < NEW_FLAGS_AMOUNT) {
      indices = lockedCountries.map((c, i) => i);
    } else {
      while (indices.length < NEW_FLAGS_AMOUNT) {
        const r = getRandom(0, lockedCountries.length);
        if (!indices.includes(r)) indices.push(r);
      }
    }
    const newFlags = indices.map((i) => lockedCountries[i]);

    newFlags.forEach((country) => {
      const info = {
        isUnlocked: true,
        lastReviewed: country.lastReviewed ?? "",
        numAttempts: country.numAttempts ?? 0,
        numCorrect: country.numCorrect ?? 0,
      };

      // THIS WORKED
      const name = stub(country.name);
      set(ref(this.db, `countries/${name}`), info);
    });

    this.$emit("newFlags", newFlags);
  }

  // ======================================================================
  // RULES/LOGIC FOR UNLOCKING FLAGS
  // ======================================================================

  // Should return a message  and a boolean  "value"
  // Message should be EITHER
  // (1) must review all within previous day (third)
  // (2) must review 75% to level X (second)
  // (3) must have X successful reviews (prob first)
  unlockFlagsDisabled(subregion: string) {
    const countries = this.getCountries(subregion);

    if (!this.hasEnoughSuccesses(countries)) {
      return {
        message: `You need ${this.numNeededSuccesses(
          countries
        )} successful reviews in this subregion. You have accrued a scanty ${this.numSuccesses(countries)}.`,
        value: true,
      };
    }
    if (!countries.every((c) => this.hasBeenReviewedWithinDay(c))) {
      return {
        message: "You need to review all of this subregion's countries within the last 24 hours.",
        value: true,
      };
    }
    if (!this.hasBeenReviewedToLevel(countries, this.levelNeeded(countries))) {
      return {
        message: `You need to review 75% of this subregion's countries to level ${this.levelNeeded(countries)}.`,
        value: true,
      };
    }

    return {
      message: "",
      value: false,
    };
  }

  // TODO
  hasBeenReviewedWithinDay(country) {
    return true;
  }

  getRuleIndex(countries) {
    const numUnlocked = countries.filter((c) => c.isUnlocked).length;
    const ruleIndex = Math.floor(numUnlocked / NEW_FLAGS_AMOUNT);
    return ruleIndex;
  }

  numNeededSuccesses(countries) {
    const ruleIndex = this.getRuleIndex(countries);
    return UNLOCK_COUNTRIES_RULES.NUMBER_REVIEWS[ruleIndex];
  }

  numSuccesses(countries) {
    return countries.reduce((acc, country) => acc + (country.numCorrect ?? 0), 0);
  }

  hasEnoughSuccesses(countries) {
    return this.numSuccesses(countries) >= this.numNeededSuccesses(countries);
  }

  levelNeeded(countries) {
    const ruleIndex = this.getRuleIndex(countries);
    return UNLOCK_COUNTRIES_RULES.LEVEL_OF_COMPETENCE[ruleIndex];
  }

  hasBeenReviewedToLevel(countries, level) {
    const total = countries.filter((c) => c.isUnlocked).length;
    const amountReviewedToLevel = countries.filter((c) => c.numCorrect >= level).length;
    // console.log(amountReviewedToLevel, total);
    return amountReviewedToLevel / total >= 0.75;
  }

  // ======================================================================

  // Only let user unlock new subregion in region
  // IF every subregion in the region that has any unlocked countries has ALL unlocked countries
  // How to determine whether they can start a new continent? Maybe just let them? That's current behavior
  // i.e. It's disabled if it's  not the case that every subregion in the region with some unlocked has every locked.
  // i.e. Disabled if there exists a subregion in the region with countries unlocked but Not All countries unlocked.
  unlockSubregionDisabled(subregion: string) {
    const region = REGIONS.find((r) => r.subregions.includes(subregion));
    return !region.subregions
      .map((subregion) => this.getCountries(subregion))
      .filter((countries) => countries.some((c) => c.isUnlocked))
      .every((countries) => countries.every((c) => c.isUnlocked));
  }

  getCountries(region: string) {
    if (this.subregionCountries.length === 0) return [];

    const regionFound = REGIONS.find((x) => x.name === region);
    if (regionFound) {
      // We actually have a REGION
      return (regionFound.subregions as string[]).reduce((acc, subregion) => {
        return acc.concat(this.getCountries(subregion));
      }, []);
    }

    return this.subregionCountries.find((c) => c.name === region).countries;
  }

  getUnlockedCountries(subregion: string) {
    return this.getCountries(subregion).filter((c) => c.isUnlocked);
  }

  hasLockedCountries(subregion: string) {
    return !this.getCountries(subregion).every((c) => c.isUnlocked);
  }

  // -[x] TODO: sort so that subregions with unlocked flags are always on top
  // No idea why this triggers infinite loop error...because no slice!
  sortSubregions(subregions) {
    return subregions.slice(0).sort((a, b) => {
      return this.getUnlockedCountries(b).length - this.getUnlockedCountries(a).length;
    });
  }

  sortCountries(countries) {
    return countries.slice(0).sort((a, b) => {
      return a.isUnlocked && b.isUnlocked ? 0 : a.isUnlocked ? -1 : 1;
    });
  }

  totalReviews(subregion: string) {
    const countries = this.getCountries(subregion);
    return countries.reduce((acc, country) => acc + (country.numAttempts ?? 0), 0);
  }

  totalUnlocked(subregion: string) {
    const countries = this.getCountries(subregion);
    return countries.filter((country) => country.isUnlocked).length;
  }

  // ================================

  get path() {
    // NOTE: only need once
    var projection = d3
      .geoMercator()
      .scale(80)
      .center([150, 35]);
    var path = d3.geoPath().projection(projection);
    return path;
  }

  getPath(geom: any, subregion: string) {
    const { id } = geom;

    const country = this.countriesForMap.find((c) => parseInt(c.uni) === id);
    const alpha3 = country ? country.iso3 : "";

    const countryData = this.subregionCountries
      .reduce((acc, val) => {
        return acc.concat(val.countries || []);
      }, [])
      .find((x) => x.alpha3Code === alpha3);

    let fill = "gray";

    if (countryData && countryData.subregion === subregion) {
      // console.log("this", this.hoveredAlpha3, "alp", alpha3);

      fill = "blue";
      if (countryData.isUnlocked) {
        fill = "gold";
      }

      // Kinda works, but is very slow:
      // if (this.hoveredAlpha3 === alpha3) {
      //   fill = "red";
      // }
    }

    return {
      fill,
      d: this.path(geom),
    };
  }

  get allCountries() {
    return this.subregionCountries.reduce((acc, val) => [...acc, ...val.countries], []);
  }

  getLanguagesRender(country) {
    return Object.values(country.languages).reduce((acc, val) => {
      return acc ? `${acc}, ${val}` : val;
    }, "");
  }

  getBordersRender(country) {
    if (country.borders.length === 0) return "None";
    return country.borders.reduce((acc, code) => {
      const c = this.allCountries.find((x) => x.code3 === code);
      return `${acc ? acc + " " : ""}${c.flag}`;
    }, "");
  }
}
</script>

<style scoped>
.page {
  max-width: 1320px;
  margin: 0 auto;
  padding: 0 2.5rem 4rem;
}

/* ---------- Hero ---------- */
.hero {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 2rem;
  padding: 3.5rem 0 2rem;
}

.hero h1 {
  font-size: 3.4rem;
  line-height: 1.05;
  margin: 0.4rem 0 0.6rem;
  letter-spacing: -0.02em;
}

.hero-sub {
  color: var(--muted);
  font-size: 1.1rem;
  max-width: 34rem;
  margin: 0 0 1.4rem;
}

.overall {
  max-width: 30rem;
}

.bar {
  height: 10px;
  background: var(--line);
  border-radius: 999px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--primary), #8b5cf6);
  transition: width 0.4s;
}

.overall-label {
  margin-top: 0.5rem;
  color: var(--muted);
  font-size: 0.9rem;
}

.overall-label b {
  color: var(--ink);
}

.dot {
  margin: 0 0.4rem;
  color: var(--faint);
}

/* ---------- Toolbar ---------- */
.toolbar {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  background: var(--card);
  padding: 0.7rem 1.1rem;
  border-radius: 999px;
  box-shadow: var(--shadow-sm);
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--muted);
  flex-shrink: 0;
}

.toggle {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  cursor: pointer;
  user-select: none;
}

.toggle input {
  display: none;
}

.switch {
  width: 30px;
  height: 18px;
  border-radius: 999px;
  background: var(--line);
  position: relative;
  transition: background 0.15s;
}

.switch::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: white;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  transition: transform 0.15s;
}

.toggle input:checked + .switch {
  background: var(--primary);
}

.toggle input:checked + .switch::after {
  transform: translateX(12px);
}

.size {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.size input {
  width: 90px;
  accent-color: var(--primary);
}

/* ---------- Region nav ---------- */
.region-nav {
  position: sticky;
  top: 0;
  z-index: 30;
  display: flex;
  gap: 0.5rem;
  padding: 0.8rem 0;
  background: rgba(245, 246, 250, 0.9);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--line);
  margin-bottom: 1rem;
}

.region-link {
  padding: 0.4rem 0.9rem;
  border-radius: 999px;
  text-decoration: none;
  color: var(--ink);
  font-weight: 600;
  font-size: 0.9rem;
  transition: background 0.15s;
}

.region-link:hover {
  background: var(--card);
  box-shadow: var(--shadow-sm);
}

.region-link-count {
  margin-left: 0.3rem;
  color: var(--faint);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

/* ---------- Regions & subregions ---------- */
.region {
  padding-top: 2.5rem;
  scroll-margin-top: 3.5rem;
}

.region-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.region-header h2 {
  font-size: 2.2rem;
  margin: 0;
  letter-spacing: -0.01em;
}

.subregion {
  background: var(--card);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  padding: 1.6rem 1.8rem;
  margin-bottom: 1rem;
  scroll-margin-top: 4.5rem;
}

.subregion-locked {
  background: transparent;
  box-shadow: none;
  border: 1.5px dashed var(--line);
  padding: 1rem 1.8rem;
}

.subregion-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1.5rem;
  margin-bottom: 1.4rem;
}

.subregion h3 {
  font-size: 1.45rem;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.star {
  width: 22px;
  height: 22px;
  fill: var(--gold);
}

.stats {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  margin-top: 0.5rem;
  color: var(--muted);
  font-size: 0.88rem;
}

.mini-bar {
  width: 90px;
  height: 6px;
  border-radius: 999px;
  background: var(--line);
  overflow: hidden;
  margin-right: 0.7rem;
}

.mini-bar-fill {
  height: 100%;
  background: var(--primary);
}

.mini-bar-fill.complete {
  background: var(--gold);
}

.actions {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.hint {
  color: var(--muted);
  font-size: 0.82rem;
  font-style: italic;
  max-width: 22rem;
  text-align: right;
  margin-right: 0.4rem;
}

.locked-row {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.locked-row h3 {
  color: var(--muted);
  font-size: 1.15rem;
}

.locked-count {
  color: var(--faint);
  font-size: 0.85rem;
  margin-right: auto;
}

.locked-row .hint {
  text-align: right;
}

/* ---------- Country cards ---------- */
.countries-container {
  display: flex;
  flex-wrap: wrap;
  gap: 1.6rem 1.4rem;
}

.country {
  font-size: 0.82rem;
  min-width: 96px;
}

.flag-frame {
  aspect-ratio: 3 / 2;
  width: 100%;
  margin-bottom: 0.6rem;
}

.flag-img {
  width: 100%;
  height: 100%;
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center bottom;
  filter: drop-shadow(0 2px 4px rgba(15, 23, 42, 0.25));
  transition: transform 0.15s;
}

.country:hover .flag-img {
  transform: translateY(-3px) scale(1.03);
}

.flag-placeholder {
  width: 100%;
  height: 100%;
  border-radius: 8px;
  background: repeating-linear-gradient(-45deg, #eef0f5, #eef0f5 8px, #e6e9f0 8px, #e6e9f0 16px);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--faint);
  font-size: 0.75rem;
}

.lock {
  width: 28%;
  max-width: 34px;
  stroke: var(--faint);
  stroke-width: 2;
  fill: none;
}

.lock rect {
  fill: var(--faint);
  stroke: none;
}

.lock.small {
  width: 18px;
}

.country-name {
  font-weight: 700;
  font-size: 0.98rem;
  margin-bottom: 0.3rem;
}

.locked .country-name {
  color: var(--faint);
}

.details {
  color: var(--muted);
  line-height: 1.55;
}

.facts {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.15rem 0.6rem;
  align-items: baseline;
}

.label {
  color: var(--faint);
  font-weight: 700;
  font-size: 0.66rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.score-pill {
  background: var(--primary-soft);
  color: var(--primary);
  font-weight: 700;
  padding: 0.05rem 0.5rem;
  border-radius: 999px;
  font-variant-numeric: tabular-nums;
}

.locked-note {
  color: var(--faint);
  font-style: italic;
}
</style>
