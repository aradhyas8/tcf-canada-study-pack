// Sidebar order and page files. To add a page: write an .mdx file in ./pages and list it here.
// The study plan, Today view and countdown live in ./local and only appear in `npm run dev`.
import type { MDXContent } from 'mdx/types'
import overview from './pages/overview.mdx'
import lrPlan from './pages/lr-plan.mdx'
import lrDaily from './pages/lr-daily.mdx'
import lrTraps from './pages/lr-traps.mdx'
import cePatterns from './pages/ce-patterns.mdx'
import coPatterns from './pages/co-patterns.mdx'
import lrBasics from './pages/lr-basics.mdx'
import writingPlan from './pages/writing-plan.mdx'
import writingMemory from './pages/writing-memory.mdx'
import writingT1 from './pages/writing-t1.mdx'
import writingT2 from './pages/writing-t2.mdx'
import writingT3 from './pages/writing-t3.mdx'
import speakingStart from './pages/speaking-start.mdx'
import speakingT1 from './pages/speaking-t1.mdx'
import speakingT2 from './pages/speaking-t2.mdx'
import speakingT3 from './pages/speaking-t3.mdx'
import speakingPron from './pages/speaking-pron.mdx'
import grammarMap from './pages/grammar-map.mdx'
import grammarConj from './pages/grammar-conj.mdx'
import grammarPast from './pages/grammar-past.mdx'
import grammarMoods from './pages/grammar-moods.mdx'
import grammarBuild from './pages/grammar-build.mdx'
import grammarNouns from './pages/grammar-nouns.mdx'
import grammarReport from './pages/grammar-report.mdx'
import grammarErrors from './pages/grammar-errors.mdx'
import vocab from './pages/vocab.mdx'
import answers from './pages/answers.mdx'
import method from './pages/method.mdx'

export type Skill = 'ce' | 'co' | 'ee' | 'eo' | 'gr'
export type Page = { id: string; label: string; Page: MDXContent; skill?: Skill }
export type Section = { id: string; label: string; group: 'Start' | 'Exam skills' | 'Toolkit'; skill?: Skill; Page?: MDXContent; subs: Page[] }

export const sections: Section[] = [
  { id: 'overview', label: 'Overview', group: 'Start', Page: overview, subs: [] },
  { id: 'method', label: 'How to study', group: 'Start', Page: method, subs: [] },
  {
    id: 'lr',
    label: 'Reading & listening',
    group: 'Exam skills',
    skill: 'ce',
    subs: [
      { id: 'reading', label: 'Reading patterns', Page: cePatterns },
      { id: 'listening', label: 'Listening patterns', Page: coPatterns, skill: 'co' },
      { id: 'traps', label: 'Trap sheet', Page: lrTraps },
      { id: 'daily', label: 'Practice session', Page: lrDaily },
      { id: 'plan', label: 'Which questions', Page: lrPlan },
      { id: 'basics', label: 'Scoring', Page: lrBasics },
    ],
  },
  {
    id: 'writing',
    label: 'Writing',
    group: 'Exam skills',
    skill: 'ee',
    subs: [
      { id: 'plan', label: 'Types & checklist', Page: writingPlan },
      { id: 't1', label: 'T1 · Message', Page: writingT1 },
      { id: 't2', label: 'T2 · Article & letter', Page: writingT2 },
      { id: 't3', label: 'T3 · Stance', Page: writingT3 },
      { id: 'memory', label: 'Memory sheet', Page: writingMemory },
    ],
  },
  {
    id: 'speaking',
    label: 'Speaking',
    group: 'Exam skills',
    skill: 'eo',
    subs: [
      { id: 'start', label: 'Start here', Page: speakingStart },
      { id: 't1', label: 'T1 · Interview', Page: speakingT1 },
      { id: 't2', label: 'T2 · Ask questions', Page: speakingT2 },
      { id: 't3', label: 'T3 · Give your opinion', Page: speakingT3 },
      { id: 'pron', label: 'Pronunciation', Page: speakingPron },
    ],
  },
  {
    id: 'grammar',
    label: 'Grammar',
    group: 'Toolkit',
    skill: 'gr',
    subs: [
      { id: 'map', label: 'Start here', Page: grammarMap },
      { id: 'conj', label: 'Conjugation', Page: grammarConj },
      { id: 'past', label: 'Past & future', Page: grammarPast },
      { id: 'moods', label: 'Conditionnel · si · subjonctif', Page: grammarMoods },
      { id: 'build', label: 'Sentence builders', Page: grammarBuild },
      { id: 'nouns', label: 'Pronouns & emphasis', Page: grammarNouns },
      { id: 'report', label: 'Ask & report', Page: grammarReport },
      { id: 'errors', label: 'Top mistakes', Page: grammarErrors },
    ],
  },
  { id: 'vocab', label: 'Vocabulary', group: 'Toolkit', Page: vocab, subs: [] },
  { id: 'answers', label: 'My answers', group: 'Toolkit', Page: answers, subs: [] },
]
