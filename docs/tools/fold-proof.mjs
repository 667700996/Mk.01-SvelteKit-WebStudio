/**
 * Asks the running lab for the folds of a list of words: on how many facets the paper lies flat, how
 * many layers the knife goes through, how much longer the outline is than the cut, how much the paper
 * gives on the way, and how long it took. Words without folds on the sheets that are tried are named too.
 * Then it counts how many of fifty common nouns can be folded, in English and in Korean.
 *
 *   npm run build && npm run preview       # in one terminal
 *   node docs/tools/fold-proof.mjs         # in another
 */
import { chromium } from "@playwright/test";

const WORDS = [
  ...["LIGHT", "PAPER", "FOLD", "STAR", "CUT", "HELLO", "WAVE", "WORD", "LOVE", "GLASS"],
  ...["SIGNAL", "MATTER", "ORIGAMI", "MK.01", "2027", "HOUSE", "BIRD", "TREE", "SNOW", "WATER"],
  ...["빛", "꽃", "별", "나무", "바다", "사랑", "구름", "안녕", "신호", "물질"],
  ...["한글", "그림자", "생명", "종이", "소리", "하늘", "종이접기"],
];
const COMMON = {
  English: [
    ...["TIME", "LIFE", "HAND", "PART", "CHILD", "WOMAN", "PLACE", "WORK", "WEEK", "CASE"],
    ...["POINT", "HOUSE", "NIGHT", "MONEY", "STORY", "FACT", "MONTH", "RIGHT", "STUDY", "BOOK"],
    ...["JOB", "ISSUE", "SIDE", "KIND", "HEAD", "FRIEND", "POWER", "HOUR", "GAME", "LINE"],
    ...["END", "MEMBER", "LAW", "CAR", "CITY", "NAME", "TEAM", "MINUTE", "IDEA", "KID"],
    ...["BODY", "PARENT", "FACE", "LEVEL", "OFFICE", "DOOR", "HEALTH", "PERSON", "ART", "WAR"],
  ],
  Korean: [
    ...["사람", "때", "일", "말", "사회", "집", "문제", "문화", "소리", "생각"],
    ...["여자", "남자", "인간", "정부", "아이", "나라", "경우", "학교", "눈", "길"],
    ...["손", "물", "시간", "세계", "운동", "땅", "지역", "정신", "이름", "경제"],
    ...["시대", "역사", "과정", "사실", "국가", "마음", "국민", "생활", "힘", "관계"],
    ...["가운데", "교육", "기술", "활동", "영화", "얼굴", "의미", "방법", "새", "과학"],
  ],
};
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ reducedMotion: "reduce" });
await page.goto("http://localhost:4173/labs/one-cut#word=I");
const reading = (name) =>
  page.locator(".telemetry dl > div").filter({ hasText: name }).locator("dd").innerText();
const says = (pattern) =>
  page.waitForFunction(
    (pattern) =>
      new RegExp(pattern).test(document.querySelector(".stage [aria-live]")?.textContent),
    pattern,
    { timeout: 300_000 },
  );
await says("frees “I”");

/** Whether the page has found folds for a word, as soon as it knows. */
const folds = async (word) => {
  await page.getByLabel("Word", { exact: true }).fill(word);
  await says(`(frees|were found for) “${word}”`);
  return !(await page.locator(".stage [aria-live]").innerText()).startsWith("No folds");
};

let found = 0;
for (const word of WORDS) {
  if (!(await folds(word))) {
    console.log(`${word}: no folds found`);
    continue;
  }
  found += 1;
  await page.waitForFunction(() => {
    const rows = [...document.querySelectorAll(".telemetry dl > div")];
    return rows.at(-1)?.textContent.trim().endsWith("s");
  });
  const [facets, creases, layers, ratio, gives, took] = await Promise.all(
    ["Facets", "Folds", "Layers", "Outline", "Paper gives", "Found in"].map(reading),
  );
  console.log(
    `${word}: ${facets} facets, folds ${creases}, ${layers} layers, ${ratio}, gives ${gives}, ${took}`,
  );
}
console.log(`${found} of ${WORDS.length} words`);

for (const [language, nouns] of Object.entries(COMMON)) {
  const without = [];
  for (const noun of nouns) {
    const began = Date.now();
    if (!(await folds(noun)))
      without.push(`${noun} (after ${Math.round((Date.now() - began) / 1000)} s)`);
  }
  const all = nouns.length;
  console.log(
    `${language}: ${all - without.length} of ${all} nouns, all but ${without.join(", ") || "none"}`,
  );
}
await browser.close();
