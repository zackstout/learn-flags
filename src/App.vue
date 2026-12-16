<template>
  <div id="app">
    <!-- <div class="welcome" v-html="welcomeHtml"></div> -->

    <MyFlags :subregionCountries="subregionCountries" @newFlags="handleNewFlags" :db="db" />

    <LearnFlags :countries="newFlags" v-if="newFlags.length > 0" />

    <Quiz :flagFirst="true" :db="db" v-if="quiz && quiz.length > 0" />
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch } from "vue-property-decorator";

import * as axios from "axios";
import { initializeApp } from "firebase/app";
import { getDatabase, ref, set, onValue } from "firebase/database";
import Quiz from "@/components/Quiz.vue";
import LearnFlags from "@/components/LearnFlags.vue";
import MyFlags from "@/components/MyFlags.vue";
import { Getter, Mutation, State } from "vuex-class";
import { QuizQuestion, QuizQuestionIndices } from "./interfaces";

// ==================================================

const WELCOME_HTML = `<ul><li>Welcome! It looks like you have not yet begun learning the <b>Flags</b> of the world with us. Today is a wonderful day to begin!</li>

<li>There are five <b>Regions</b>: Asia, Africa, Europe, Americas, and Oceania. Each is comprised of <b>Subregions</b>.</li>

<li>You are always free to unlock the first <b>Subregion</b> of a <b>Region</b>.</li>

<li>After doing so, you will be asked to <u>complete tasks</u> before you can unlock more <b>Flags</b> within that <b>Subregion</b>, or more <b>Subregions</b> within that <b>Region.</b></li>

<li><u>Review <b>Flags</b> to gain XP points and advance!</u> Good luck and have fun!</li></ul>`;

const firebaseConfig = {
  apiKey: "AIzaSyBDhXVtVZwURQEtUPsdleJp6XEUulRZC-Y",
  authDomain: "flags-79ae1.firebaseapp.com",
  projectId: "flags-79ae1",
  storageBucket: "flags-79ae1.appspot.com",
  messagingSenderId: "918730653461",
  appId: "1:918730653461:web:a1347aef7e5b1bdc6bb31c",
};

export const stub = (str) => {
  return str.replace(/\s/g, "_").replace(/\./g, "%");
};

export const unstub = (str) => {
  return str.replace(/_/g, " ").replace(/%/g, ".");
};

// DOESN'T INCLUDE MAX
export const getRandom = (min, max) => {
  return min + Math.floor(Math.random() * (max - min));
};

import * as data from "./countries.json";
import * as data2 from "./countries2.json";

@Component({
  components: {
    Quiz,
    LearnFlags,
    MyFlags,
  },
})
export default class App extends Vue {
  allSubregions = [];
  db: any = null;
  databaseCountries: any = [];
  @Getter quiz: QuizQuestion[];

  welcomeHtml = WELCOME_HTML;

  @Getter subregionCountries: any[];
  @Mutation setDatabaseCountries: (x: any) => void;
  @Mutation setSubregions: (x: any) => void;
  @Mutation setQuizIndices: (indices: QuizQuestionIndices[]) => void;

  // If this has members, we should be showing LearnFlags modal
  newFlags = [];

  handleNewFlags(flags) {
    this.newFlags = flags;
  }

  initData(row) {
    // Ok great this was just needed to setup the DB, seems to work:
    // =============
    const stubbedName = stub(row.name);

    set(ref(this.db, `countries/${stubbedName}`), {
      lastReviewed: false,
      isUnlocked: false,
      numAttempts: 0,
      numCorrect: 0,
    });
  }

  mounted() {
    initializeApp(firebaseConfig);
    const db = getDatabase();
    this.db = db;

    // Click outside modals to close:
    document.addEventListener("mousedown", () => {
      this.newFlags = [];
      // this.quizQuestions = [];
      this.setQuizIndices([]);
    });

    onValue(ref(db, "countries"), (snapshot) => {
      const data = snapshot.val();

      // console.log("snapshot", data); // only called on first answer click....

      this.setDatabaseCountries(
        Object.keys(data).map((name) => {
          // console.log(data[name].numAttempts);
          return { name, ...data[name] };
        })
      );

      // this.setupMap();
    });

    // TODO:  Just store this data in a file yourself

    // Transform data for markup to consume:
    const allSubregions = {};

    // const brokenUrl = "https://restcountries.eu/rest/v2/";
    // const url = "https://github.com/stefangabos/world_countries/blob/master/data/en/countries.json";

    console.log("countries..", data, "countries2", data2);

    data2.forEach((country) => {
      if (!allSubregions.hasOwnProperty(country.subregion)) {
        allSubregions[country.subregion] = [];
      }
      const c = {
        ...country,
        ...{
          name: country.name.common,
          capital: country.capital[0],
          code3: country.cca3,
        },
      };
      allSubregions[country.subregion].push(c);
    });

    this.setSubregions(
      Object.keys(allSubregions).map((name) => {
        return { name, values: allSubregions[name] };
      })
    );

    //   // ==================
    //   // TESTING:
    //   // const quiz = generateQuiz(this.subregionCountries[0].countries.slice(0, 3), 5);
    //   // this.quizQuestions = quiz;
    //   // this.newFlags = this.subregionCountries[0].countries;
    // });
  }
}
</script>

<style>
:root {
  --ink: #1e293b;
  --muted: #64748b;
  --faint: #94a3b8;
  --bg: #f5f6fa;
  --card: #ffffff;
  --line: #e2e8f0;
  --primary: #4f46e5;
  --primary-dark: #4338ca;
  --primary-soft: #eef2ff;
  --gold: #f5b301;
  --success: #059669;
  --danger: #dc2626;
  --radius: 14px;
  --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.06), 0 1px 3px rgba(15, 23, 42, 0.08);
  --shadow-lg: 0 24px 60px rgba(15, 23, 42, 0.25);
}

html,
body {
  margin: 0;
  background: var(--bg);
}

#app {
  font-family: Avenir, "Avenir Next", Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: var(--ink);
  font-size: 1rem;
}

img {
  max-height: 3.5rem;
}

/* ---------- Buttons ---------- */
button {
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  padding: 0.55rem 1.1rem;
  border-radius: 999px;
  appearance: none;
  border: 1px solid transparent;
  background: var(--primary);
  color: white;
  cursor: pointer;
  transition: background 0.15s, box-shadow 0.15s, transform 0.05s;
  white-space: nowrap;
}

button:hover:not(:disabled) {
  background: var(--primary-dark);
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.25);
}

button:active:not(:disabled) {
  transform: translateY(1px);
}

button:disabled {
  background: var(--line);
  color: var(--faint);
  cursor: not-allowed;
}

button.btn-secondary {
  background: var(--card);
  color: var(--primary);
  border-color: #c7d2fe;
}

button.btn-secondary:hover:not(:disabled) {
  background: var(--primary-soft);
  box-shadow: none;
}

button.btn-secondary:disabled {
  background: var(--card);
  border-color: var(--line);
}

/* ---------- Modals ---------- */
.modal {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  z-index: 40;
}

.modal-inner {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  box-sizing: border-box;
  width: min(1080px, 92vw);
  max-height: 92vh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: var(--card);
  border-radius: 24px;
  padding: 2.5rem 3rem;
  box-shadow: var(--shadow-lg);
  z-index: 50;
  animation: modal-in 0.18s ease-out;
}

@keyframes modal-in {
  from {
    opacity: 0;
    transform: translate(-50%, -48%) scale(0.98);
  }
}

.eyebrow {
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--primary);
}
</style>
