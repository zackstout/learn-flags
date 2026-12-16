<template>
  <div>
    <div class="modal"></div>
    <div class="modal-inner learn-modal" ref="inner">
      <div class="learn-head">
        <div class="eyebrow">New flags unlocked</div>
        <div class="counter">{{ countryIndex + 1 }} of {{ countries.length }}</div>
      </div>

      <div class="learn-body">
        <div class="flag-wrap">
          <div v-if="getBgImage(currentCountry)" class="flag" :style="{ backgroundImage: getBgImage(currentCountry) }"></div>
          <div v-else class="flag-missing">No flag image</div>
        </div>

        <div class="info">
          <h2>{{ unstubInner(currentCountry.name) }}</h2>
          <div class="subregion">{{ currentCountry.subregion }}</div>

          <dl>
            <dt>Capital</dt>
            <dd>{{ currentCountry.capital }}</dd>
            <dt>Area</dt>
            <dd>{{ numberWithCommas(currentCountry.area) }} km<sup>2</sup></dd>
            <dt>Languages</dt>
            <dd>{{ getLanguagesRender(currentCountry) }}</dd>
            <dt>Borders</dt>
            <dd class="borders">{{ getBordersRender(currentCountry) }}</dd>
          </dl>
        </div>
      </div>

      <div class="learn-nav">
        <button class="btn-secondary nav-btn" @click="decrement" aria-label="Previous flag">&#8592;</button>
        <div class="dots">
          <span
            v-for="(c, i) in countries"
            :key="i"
            class="nav-dot"
            :class="{ active: i === countryIndex }"
            @click="countryIndex = i"
          ></span>
        </div>
        <button class="btn-secondary nav-btn" @click="increment" aria-label="Next flag">&#8594;</button>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue } from "vue-property-decorator";
import { unstub } from "@/App.vue";
import { Getter } from "vuex-class";
import { flagBackground } from "@/flags";

interface Country {
  name: string;
  flag: string;
}

// TODO: Should be "take quiz" immediately from this view button.
// TODO: Should immediately mark all as "unlocked" once this mounts (or just before passing to this modal?)
// That way, when this modal closes, they will show up as unlocked.

@Component({
  components: {},
})
export default class LearnFlagsComponent extends Vue {
  @Prop({ default: true }) readonly flagFirst: boolean;
  @Prop() readonly countries: Country[];
  @Getter subregionCountries: any[];

  countryIndex = 0;

  unstubInner(x) {
    return x ? unstub(x) : "";
  }

  getBgImage(country) {
    return flagBackground(country);
  }

  mounted() {
    (this.$refs.inner as HTMLElement).addEventListener("mousedown", (ev: any) => ev.stopPropagation());

    // console.log("sub..", this.subregionCountries);
  }

  numberWithCommas(x) {
    return x && x.toString() ? x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") : "";
  }

  get currentCountry() {
    // console.log("curr....", this.countries);
    return this.countries.length > 0 ? this.countries[this.countryIndex] : {};
  }

  increment() {
    if (this.countryIndex === this.countries.length - 1) {
      this.countryIndex = 0;
    } else {
      this.countryIndex += 1;
    }
  }

  decrement() {
    if (this.countryIndex === 0) {
      this.countryIndex = this.countries.length - 1;
    } else {
      this.countryIndex -= 1;
    }
  }

  get allCountries() {
    return this.subregionCountries.reduce((acc, val) => [...acc, ...val.countries], []);
  }

  getLanguagesRender(country) {
    return Object.values(country.languages || {}).reduce((acc, val) => {
      return acc ? `${acc}, ${val}` : val;
    }, "");
  }

  getBordersRender(country) {
    if (!country.borders || country.borders.length === 0) return "None";
    return country.borders.reduce((acc, code) => {
      const c = this.allCountries.find((x) => x.code3 === code);
      return `${acc ? acc + " " : ""}${c.flag}`;
    }, "");
  }
}
</script>

<style scoped>
.learn-modal {
  padding: 2.2rem 2.8rem 2rem;
}

.learn-head {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.8rem;
}

.counter {
  color: var(--muted);
  font-size: 0.9rem;
  font-weight: 600;
}

.learn-body {
  width: 100%;
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 3rem;
  align-items: center;
}

.flag-wrap {
  aspect-ratio: 3 / 2;
}

.flag {
  width: 100%;
  height: 100%;
  background-size: contain;
  background-position: center;
  background-repeat: no-repeat;
  filter: drop-shadow(0 10px 24px rgba(15, 23, 42, 0.28));
}

.flag-missing {
  width: 100%;
  height: 100%;
  border-radius: 12px;
  background: var(--bg);
  color: var(--faint);
  display: flex;
  align-items: center;
  justify-content: center;
}

.info h2 {
  font-size: 2.8rem;
  line-height: 1.05;
  margin: 0;
  letter-spacing: -0.02em;
}

.subregion {
  display: inline-block;
  margin-top: 0.7rem;
  padding: 0.2rem 0.7rem;
  border-radius: 999px;
  background: var(--primary-soft);
  color: var(--primary);
  font-weight: 600;
  font-size: 0.85rem;
}

dl {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.75rem 1.4rem;
  margin: 1.8rem 0 0;
  font-size: 1.05rem;
}

dt {
  color: var(--faint);
  font-weight: 700;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding-top: 0.25rem;
}

dd {
  margin: 0;
}

.borders {
  font-size: 1.4rem;
  letter-spacing: 0.15em;
  line-height: 1.2;
}

.learn-nav {
  display: flex;
  align-items: center;
  gap: 1.2rem;
  margin-top: 2.2rem;
}

.nav-btn {
  width: 44px;
  height: 44px;
  padding: 0;
  font-size: 1.1rem;
}

.dots {
  display: flex;
  gap: 8px;
}

.nav-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: var(--line);
  cursor: pointer;
  transition: width 0.2s, background 0.2s;
}

.nav-dot.active {
  width: 24px;
  background: var(--primary);
}
</style>
