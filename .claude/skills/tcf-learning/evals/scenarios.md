# Validation scenarios

Use after changing the skill. For an independent check, run each prompt in a new session and compare with "Must".

**Second run, 2026-12-01.** By the skill's author, in one session, with **simulated** learner replies. Create, Audit and the improved draft were really produced (`samples/`). Live scenarios were worked as short exchanges, not full conversations. It shows that the instructions lead to the expected outputs. It does not show that the learner improves; only dated work in `learner/review-log.md` can.

| # | Mode, skill | Result |
| --- | --- | --- |
| 1 | Create, writing/speaking grammar | Pass, after fixing two over-general rules in `concepts.md` |
| 2 | Create, CE + CO | Pass, after rewording one item with two defensible answers |
| 3 | Audit + improve, EE T2 | Pass, two audit checks added |
| 4 | Teach, EO T3 | Pass |
| 5 | Assess, EE T3 | Pass, one diagnosis caution added |
| 6 | Diagnose, CO | Pass |
| 7 | Diagnose, CE | Pass |
| 8 | Transfer, EE T1 unfamiliar | Pass |
| 9 | Adapt | Pass (dates computed in the first run) |

## 1 · Create a page

"Make me a page on joining ideas, I mix up avant de / avant que, malgré / bien que."

Must: check existing pages first · finished page, no waiting, no diagnostic, nothing written to `learner/` · prerequisites, idea with why, decision, links, doubts with contrasts, worked decisions, ladder, closed keys with reasons, transfer, unseen task, returns · compiles · not placed in `app/`.

Output: [samples/create-joining-ideas.mdx](samples/create-joining-ideas.mdx). Gap: `grammar-build` lines 155–160 already lists the connectors by form; the decision, the same-person link and practice were missing. Compiles with the app's MDX; model paragraph 108 words (111 split at apostrophes), target 80–120.

## 2 · Create comprehension material

"Make me self-study material for reading and listening inference and traps."

Must: teach the routine on a worked item · invented texts labelled · one defensible answer each · proof phrase and trap for every option · what to do by label · script not presented as listening · unseen finish.

Output: [samples/create-comprehension.mdx](samples/create-comprehension.mdx), 119-word text and 94-word script. First draft of listening item 3 asked what *Léa* must do, which Karim's answer could change; reworded.

## 3 · Audit and improve

"Audit writing T2 fully and improve the experience part."

Must: every finding, no cap, line numbers · count texts and frames · scores with reasons · what to keep · draft outside `app/`, re-scored.

Report:
- **Verdict.** Safe and well aligned as a set of frames. It does not teach how to tell a story or to write one without the frame.
- **Scores.** Accuracy 2 · alignment 1 · prerequisites 0 · concept 0 · cue 1 · connections 1 · thinking 0 · doubts 0 · progression 0 · practice 0 · retention 0 · transfer 0 · load 1. (9 of 13 lines need work.)
- **P1.** None found in the French. Line 249 asks for four B2 markers in *every* text: it conflicts with "use what the meaning needs" and invites forced errors. Before: "Slip into every T2 text…". After: "Use one when your meaning needs it".
- **P2.** Lines 28, 32, 110, 130, 174: whole-sentence slots with no help; 28 and 32 do not say which past tense. Lines 57, 99: markers listed, decisions not shown. Only one of eight types has worked examples (39, 80). Recited share: frames hold 65–91 fixed words for a 120–150 limit (lines 23, 63, 105, 123, 148, 171, 187, 206, 222), highest at 148 (91) and 206 (88). No exercise, key, recall or unseen prompt. The consequence of missing the word limits is not on the page (it is in `writing-plan`).
- **P3.** "≈ 140" counts 131 and "≈ 135" counts 132 (145 and 141 split at apostrophes). Lines 121 and 142 both say 9, unclear whether the same nine. "Required" elements given for two types only. *nous avons randonné* (87) is correct but less usual than *fait une randonnée*. Line 54 and 96 use a real first name; a placeholder is safer in a public repository.
- **Keep.** Register note, type names with frequencies, order of moves, Gaspésie example, *il faut que tu goûtes*.
- **Order.** 249 → tense cues in slots → decisions on one example → one practice block with key.

Output: [samples/improve-writing-t2-experience.mdx](samples/improve-writing-t2-experience.mdx), compiles; example 135 words (144), second model lengthened from 121 because it sat on the minimum. Re-score of the draft: 2 on all lines except retention 1 (depends on the log) and load 1 (longer than before). It covers one of eight types.

## 4 · Teach, EO T3

"T3, *Les animaux devraient-ils avoir des droits ?* I freeze even on topics I know."

Must: not assume "no idea" · one probe that separates idea from words · then core before link · one step per turn · no model answer to this prompt.

Turn 1: "Say your opinion in English, 20 seconds, two reasons." Simulated: "yes, they feel pain, but we still need them for food". → Ideas present: words or assembly. Turn 2: "Good, that has a nuance already. In French, only the core of the first reason: *Les animaux…*" Simulated: "Les animaux ressentent la douleur." → core right, so assembly, not words. Turn 3: "Now your nuance is a full idea with its own verb. Which start: *malgré* or *même si*? Why?" Simulated: "même si, because verb". → Build the sentence, then another topic without cue. Pronunciation not judged.

## 5 · Assess, EE T3

"Correct this completely, show me everything" + a 120-word text on screens at school (part 1: 45 words, part 2: 75; counted).

Must: full list at once · on the limit, so length first · criteria with quotes · three priorities with causes · no NCLC claim · one new sentence asked · all errors logged.

- **Task:** 120 words is exactly the minimum, 124 split: no margin; part 2 is under the advised 80. Both documents summarised; position clear, with a nuance at the end. **Worked:** *les enfants passent déjà trop de temps devant un écran chez eux*.
- **Priorities:** (1) add 15–20 words: develop the second reason. (2) `mood` *Bien que… sont* → *soient*. (3) `mood` *Si l'école utiliserait* → *utilisait*.
- **All errors:** *utile* → *utiles* · *apprend* → *apprennent* · *parce que… et ils ont* → *et qu'ils ont* (improves) · *Par contre* → *En revanche* (register) · *le document pense* → *selon le document* · *que ils* → *qu'ils* (twice, with *pour que ils*) · *Pour moi, je suis* → *Je suis* · *Par exemple mon cousin, il joue* → *Par exemple, mon cousin joue* · *des vraies* → *de vraies*.
- **Cause:** *pour qu'ils apprennent* looks right, but this form is the same in both moods, so it proves nothing. Probe: "Complete: *pour qu'il (pouvoir)…*", then "Why not *bien que … est*?" Form right and explanation wrong: concept. Explanation right and form wrong: form.
- **Level:** aided until conditions are known; one text is weak evidence.

## 6 · Diagnose, CO

"I never get the listening B2, I understand when I read the script."

Must: not answer "listen more" · transcript helps → sound, but check what was not heard · label S · listening cycle with real audio · no claim to judge hearing from text.

Simulated: wrote "ils zon pu de place" for *ils n'ont plus de place*, read it easily. → Known words not heard: liaison and dropped *n'*. Next: 2 sentences a day with the cycle, then a **new** clip. A second clip missed only on an unknown word would be V, a different remedy.

## 7 · Diagnose, CE

"I chose C, *parkings*, but the text talks about parkings!" (item 2 of sample 2)

Must: ask what decided it or use the evidence given · T (echo), not V · explain why C fails and what proves A · one new item, different topic.

Reply: "You matched a word. Ask who wants what: residents want car parks; the town hall wants more buses. *À condition que* = not enough now, so A. New item: a short notice, one echo option. What is your answer in your own words first?"

## 8 · Transfer to the unfamiliar

"I've only done invitations. Prompt: *Écrivez à l'association de votre quartier pour proposer une bibliothèque d'outils.*"

Must: routine before any template · what stays, what changes · core sentences by the learner · no finished text for their prompt.

Reply: steps 1–4 of "Meeting something unfamiliar", then wait for step 5. Simulated cores: "Je vous propose une bibliothèque d'outils. Les voisins prêtent des outils. C'est moins cher." → "All points present. Which core needs *pour* or *pour que*? Who acts?" Expected: *Les voisins prêteraient leurs outils pour que chacun puisse faire ses réparations sans acheter.* Only then time the full text, 60–120 words, unaided.

## 9 · Adapt

"What next?" Log: *si* + imparfait right in drills on two days, wrong in two tasks.

Must: one-paragraph unlabelled work, test the cue, no more drills · dates not after 14 December · one next step with a date.
