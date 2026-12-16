<template>
  <div>
    <div class="modal"></div>
    <div class="modal-inner quiz-modal" ref="inner">
      <div v-if="complete" class="complete">
        <svg class="big-star" viewBox="0 0 24 24">
          <path d="M12 2l2.9 6.6 7.1.7-5.4 4.8 1.6 7L12 17.3 5.8 21l1.6-7L2 9.3l7.1-.7z" />
        </svg>
        <h2>Well done!</h2>
        <p>You finished this review. Every correct answer counts toward unlocking more flags.</p>
        <button @click="close">Back to my flags</button>
      </div>

      <div class="quiz" v-else>
        <div class="quiz-top">
          <div class="eyebrow">Question {{ questionIndex + 1 }} of {{ quiz.length }}</div>
          <div class="segments">
            <div
              v-for="(x, i) in quiz"
              :key="i"
              class="segment"
              :class="{ done: questionIndex > i, current: questionIndex === i }"
            ></div>
          </div>
        </div>

        <h2 class="prompt">Can you identify this flag?</h2>

        <div v-if="flagFirst" class="flag-image" :style="{ backgroundImage: getBgImage(currentQuestion.country) }"></div>
        <div class="country-prompt" v-else>{{ displayName(currentQuestion.country.name) }}</div>

        <div class="answers">
          <button
            v-for="(answer, i) in currentQuestion.answers"
            :key="i"
            class="answer"
            :class="{ wrong: wrongNames.includes(answer.name) }"
            :disabled="wrongNames.includes(answer.name)"
            @click="answerClick(answer)"
          >
            <span class="answer-key">{{ "ABCD"[i] }}</span>
            <span v-if="flagFirst">{{ displayName(answer.name) }}</span>
            <span v-else class="answer-flag" :style="{ backgroundImage: getBgImage(answer) }"></span>
          </button>
        </div>

        <div class="feedback" :class="{ error: feedback.isError }">
          {{ feedback.message }}
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue } from "vue-property-decorator";
import { stub, unstub } from "@/App.vue";
import { getDatabase, ref, set } from "firebase/database";
import { State, Mutation, Getter } from "vuex-class";
import { QuizQuestion, Country } from "@/interfaces";
import { flagBackground } from "@/flags";

// TODO: Think we want vuex.....  reactivity is getting annoying with nesting and adding props via Object.assign....

@Component({
  components: {},
})
export default class QuizComponent extends Vue {
  @Prop({ default: true }) readonly flagFirst: boolean;
  // @Prop() readonly questions: QuizAnswer[][];

  @Getter quiz: QuizQuestion[];
  @Mutation setQuizIndices: (indices: any[]) => void;
  @Prop() db: any;

  feedback = {
    isError: false,
    message: "Choose an answer.",
  };

  complete = false;

  questionIndex = 0;
  answeredWrong = false; // controls whether "try again" modal/message shows
  wrongNames: string[] = []; // answers already tried (and wrong) for the current question

  getBgImage(country) {
    return flagBackground(country);
  }

  displayName(name: string) {
    return name ? unstub(name) : "";
  }

  close() {
    this.setQuizIndices([]);
  }

  mounted() {
    // console.log("mount qz", this.questions.slice(0));
    // this.$nextTick(() => {
    (this.$refs.inner as HTMLElement).addEventListener("mousedown", (ev: any) => ev.stopPropagation());
    // });
  }

  get currentQuestion(): QuizQuestion {
    if (this.quiz.length === 0) return { country: null, answers: [] };
    return this.quiz[this.questionIndex];
  }

  answerClick(answer: Country) {
    // - [ ] TODO: Handle right/wrong .... maybe gray out tried & wrong answers?
    // Just give some feedback.

    // OHO!  We don't update ANSWER's data, but QUESTION'S........
    // TODO: this not really working......
    // const questionCountry = this.currentQuestion.find((x) => x.isCorrect);

    const questionCountry = this.currentQuestion.country;
    const name = stub(questionCountry.name);
    // console.log(questionCountry.numAttempts, name);

    const info = {
      isUnlocked: questionCountry.isUnlocked,
      lastReviewed: questionCountry.lastReviewed,
      numAttempts: questionCountry.numAttempts,
      numCorrect: questionCountry.numCorrect,
    };

    if (answer.name === questionCountry.name) {
      // console.log("correct!");

      this.feedback.isError = false;
      this.feedback.message = "Choose an answer.";
      this.wrongNames = [];

      info.numCorrect += 1;
      if (this.questionIndex < this.quiz.length - 1) {
        // Not yet last one
        this.questionIndex += 1;
      } else {
        // Last one --
        // console.log("done!");
        this.complete = true;
      }
    } else {
      this.feedback.isError = true;
      this.feedback.message = "Shoot, that's not correct. Try again!";
      this.wrongNames.push(answer.name);
    }
    info.numAttempts += 1;
    console.log("set with info", info.numCorrect, info.numAttempts);
    set(ref(this.db, `countries/${name}`), info);
  }
}
</script>

<style scoped>
.quiz-modal {
  width: min(820px, 92vw);
  padding: 2.2rem 2.6rem 2rem;
}

.quiz {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.quiz-top {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.segments {
  display: flex;
  gap: 6px;
}

.segment {
  width: 42px;
  height: 8px;
  border-radius: 999px;
  background: var(--line);
  transition: background 0.2s;
}

.segment.done {
  background: var(--primary);
}

.segment.current {
  background: #c7d2fe;
}

.prompt {
  font-size: 2rem;
  margin: 1.4rem 0 1.4rem;
  letter-spacing: -0.01em;
}

.flag-image,
.answer-flag {
  background-size: contain;
  background-position: center;
  background-repeat: no-repeat;
  filter: drop-shadow(0 6px 14px rgba(15, 23, 42, 0.25));
}

.flag-image {
  width: 100%;
  height: 38vh;
  margin-bottom: 2rem;
}

.country-prompt {
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 2rem;
}

.answers {
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.8rem;
}

.answer {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 1rem 1.2rem;
  border-radius: 14px;
  background: var(--card);
  color: var(--ink);
  border: 1.5px solid var(--line);
  font-size: 1.15rem;
  font-weight: 600;
  text-align: left;
}

.answer:hover:not(:disabled) {
  background: var(--primary-soft);
  border-color: var(--primary);
  box-shadow: none;
}

.answer-key {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg);
  color: var(--muted);
  font-size: 0.8rem;
  font-weight: 700;
}

.answer:hover:not(:disabled) .answer-key {
  background: var(--primary);
  color: white;
}

.answer.wrong,
.answer.wrong:disabled {
  background: #fef2f2;
  border-color: #fecaca;
  color: #b91c1c;
  text-decoration: line-through;
}

.answer-flag {
  display: block;
  width: 100%;
  height: 14vh;
}

.feedback {
  margin-top: 1.2rem;
  min-height: 1.4rem;
  color: var(--muted);
  font-size: 0.95rem;
}

.feedback.error {
  color: var(--danger);
  font-weight: 600;
}

.complete {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 2rem 0;
}

.complete h2 {
  font-size: 2.4rem;
  margin: 1rem 0 0.4rem;
}

.complete p {
  color: var(--muted);
  max-width: 26rem;
  margin: 0 0 1.6rem;
}

.big-star {
  width: 72px;
  height: 72px;
  fill: var(--gold);
}
</style>
