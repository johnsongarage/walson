// 견종별 포즈 3×3 제미나이 프롬프트 만들기(2026-11-30 가르시아 "견종별로 바로 붙여 넣을 3×3 프롬프트" → "만들어 줘").
// 그림 서버(supabase/functions/dog-sheet/index.ts)의 3×3 글을 그대로 꺼내 견종마다 한 벌씩 쓴다:
//   sian-ref/dog-sheet/PROMPTS.md   — 글로 보기
//   sian-ref/dog-sheet/prompts.json — 시안 페이지 dog-pose-prompt-sian.html이 읽음(같은 날 가르시아 "시안 페이지로 정리해서 올려줘 — flow에서 찍어내게")
//     견종·메모·고쳐 달라기는 여기서, 프롬프트 글은 페이지가 index.ts를 직접 읽어 만든다(json 글은 못 읽을 때만).
// 서버 글을 고치면 이걸 다시 돌린다:  node _dev/dog-pose-prompts.mjs   (그리고 시안 페이지의 PROMPTS_V를 올린다)
// 웹(제미나이 앱·flow)에서 손으로 그릴 때는 서버가 따로 정하던 정사각형(1:1)을 글 끝에 한 줄 더한다.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const src = fs.readFileSync(path.join(root, 'supabase', 'functions', 'dog-sheet', 'index.ts'), 'utf8');

// WALK_FACE부터 LAYOUTS 끝까지 잘라 타입만 지우고 돌린다(글 조각이 바뀌어도 그대로 따라감)
const a = src.indexOf('const WALK_FACE'), b = src.indexOf('type LayoutName');
if (a < 0 || b < 0) throw new Error('index.ts에서 3×3 글을 못 찾음');
const block = src.slice(a, b)
  .replace(/^type Look = .*$/m, '')
  .replace(/\((\w+): string, (\w+): string, (\w+): string\)/g, '($1, $2, $3)')
  .replace(/\((\w+): string, (\w+): Look\)/g, '($1, $2)')
  .replace(/\((\w+): Look\)/g, '($1)')
  .replace(/\}\s*as const;/g, '};');
const LAYOUTS = new Function(block + '\nreturn LAYOUTS;')();
const prompt3x3 = (breed, look) => LAYOUTS['3x3'].prompt(breed, look).trim() + '\nThe whole image is square (1:1).';

// [아지트] 강아지(azit-room.js DOGS 순서). en = 제미나이에 주는 견종 이름(참고 그림이 먼저라 짧게)
const DOGS = [
  ['pom', '포메', 'Pomeranian'],
  ['poodle', '푸들', 'Toy Poodle'],
  ['maltese', '말티즈', 'Maltese'],
  ['knit', '파란 니트', 'small white fluffy dog wearing a blue knit sweater'],
  ['chihuahua', '치와와', 'Chihuahua'],
  ['dachs', '닥스훈트', 'Dachshund'],
  ['jindo', '진돗개', 'Korean Jindo'],
  ['shiba', '시바', 'Shiba Inu'],
  ['spitz', '스피츠', 'Japanese Spitz'],
  ['cocker', '코카스파니엘', 'American Cocker Spaniel'],
  ['chihuahua_long', '장모 치와와', 'Long-haired Chihuahua'],
  ['bichon', '비숑', 'Bichon Frise'],
  ['golden', '골든 리트리버', 'Golden Retriever'],
  ['schnauzer', '슈나우저', 'Miniature Schnauzer'],
  ['frenchie', '프렌치불독', 'French Bulldog'],
  ['sheltie', '셔틀랜드 쉽독', 'Shetland Sheepdog'],
  ['bedlington', '베들링턴 테리어', 'Bedlington Terrier'],
  ['maltipoo', '말티푸', 'Maltipoo'],
  ['greyhound', '그레이하운드', 'Greyhound'],
  ['bordercollie', '보더콜리', 'Border Collie'],
  ['beagle', '비글', 'Beagle'],
  ['corgi', '웰시코기', 'Pembroke Welsh Corgi'],
  ['yorkie', '요크셔테리어', 'Yorkshire Terrier'],
  ['shihtzu', '시츄', 'Shih Tzu'],
  ['minpin', '미니핀', 'Miniature Pinscher'],
];
const REDO = ['pom', 'maltese', 'jindo', 'bichon', 'golden', 'maltipoo', 'shihtzu'];   // 라운드 c(예전 3×3)까지만
const DONE = { poodle: { file: 'g_3x3_poodle.webp', note: '11/28 웹 — 오른쪽 아래 ✦만 지우면 됨' } };
const EYES = '털이 검정이라 눈이 묻히면 고쳐 달라기 "눈"을 한 줄 더.';
const NOTE = {
  knit: '참고 그림이 위아래가 뒤집힌(거꾸로 누운) 모습이라 옆모습을 잘 못 그리면, 그림을 위아래로 돌려서 다시 올려 보기.',
  dachs: EYES, bordercollie: EYES, minpin: EYES,
};
for (const [id] of DOGS) if (!fs.existsSync(path.join(root, 'icons', 'dot-dogs', id + '.webp'))) throw new Error('그림 없음: ' + id);

const GUIDE = 'sian-ref/dog-sheet/pose-guide-3x3.png';
const CHECKS = [
  '아홉 칸 순서: 1줄 앉기 · 갸웃 · 자기 / 2줄 걷기 A(다리 벌림) · 걷기 중간(다리 모음) · 똥 자세 / 3줄 웃기 · 으르렁 · 배 보이기(머리는 똑바로).',
  '걷기 A와 중간의 다리가 확실히 다른지. (뒷다리를 바꾸는 걷기 B는 제미나이가 못 그려서 안 써요.)',
  '먼 쪽 다리가 회색·검정이 아니라 같은 털색인지.',
  '바탕이 초록 단색이고 칸 선·글자·목줄이 없는지.',
  '오른쪽 아래 ✦ 같은 표시가 찍히면 넣을 때 지워요.',
];
const FIXES = [
  ['먼 다리가 회색', "The far-side legs came out gray. Redraw the same sheet with all four legs in the dog's own fur color - the far-side legs are only a slightly deeper shade of it."],
  ['걷기 두 장이 같음', 'Row 2, cell 1 and cell 2 look the same. Redraw them like the second attached guide: cell 1 legs wide open with the front legs crossing like an X, cell 2 legs gathered straight under the body. Keep everything else the same.'],
  ['칸 선·글자', 'Remove all grid lines, borders and text. Keep the nine dogs exactly as they are on one flat #00FF00 background.'],
  ['바탕', 'Make the whole background one flat pure #00FF00 green with no gradient or texture. Keep the dogs exactly the same.'],
  ['목줄·하네스', 'Remove the leash and harness and fill in the fur they covered. Keep everything else the same.'],
  ['다른 개 같음', 'This does not look like the dog in the first attached image. Redraw all nine cells keeping its face, coat colors, markings, ears and tail exactly like the reference.'],
  ['눈(검은 털)', 'The fur is dark, so draw the eye area with a slightly lighter ring and a clear white highlight so the eyes stay visible in every cell.'],
];

// 견종마다 한 벌 — 갸웃은 번갈아(서버는 좌우를 뽑는다), 걸을 땐 웃는 얼굴
const group = (id) => DONE[id] ? 'done' : REDO.includes(id) ? 'redo' : 'new';
const ORDER = ['redo', 'new', 'done'];
const list = ORDER.flatMap((g) => DOGS.filter((d) => group(d[0]) === g));
let n = 0;
const breeds = list.map(([id, ko, en]) => {
  const g = group(id);
  const it = { id, ko, en, group: g, img: `icons/dot-dogs/${id}.webp`, save: `h_3x3_${id}.png` };
  if (g === 'done') return Object.assign(it, { result: 'sian-ref/dog-sheet/' + DONE[id].file, note: DONE[id].note });
  const tilt = n++ % 2 ? 'right' : 'left';
  it.tilt = tilt;
  it.prompt = prompt3x3(en, { walk: 'smile', happy: 'smile', tilt });
  if (NOTE[id]) it.note = NOTE[id];
  if (g === 'redo') it.result = `sian-ref/dog-sheet/c_3x3_${id}.jpg`;   // 예전 짜임으로 받은 것(비교용)
  return it;
});

// ── PROMPTS.md ──
const md = [];
md.push(`# 견종별 포즈 3×3 — 제미나이 프롬프트 (2026-11-30)

\`node _dev/dog-pose-prompts.mjs\`로 만든 파일이에요. 프롬프트는 그림 서버(\`supabase/functions/dog-sheet/index.ts\` 3×3)와 같은 글이고,
웹에서 그릴 때만 맨 끝에 정사각형 한 줄을 더했어요. 서버 글을 고치면 이 파일도 다시 만들어요. 페이지로 보기: \`dog-pose-prompt-sian.html\`(시안 모음).

## 쓰는 법

1. 제미나이 **새 대화**를 열어요(한 대화에 한 마리 — 앞 강아지가 섞이지 않게).
2. 그림 두 장을 **이 순서로** 올려요: ① 그 견종 그림(칸마다 적힌 \`icons/dot-dogs/….webp\`) ② 자세 안내 \`${GUIDE}\`.
3. 그 견종 칸의 프롬프트를 통째로 붙여 넣어요.
4. 받은 그림은 칸에 적힌 이름(\`sian-ref/dog-sheet/h_3x3_영어이름.png\`)으로 저장해요. h는 이번 라운드 글자예요.

## 받으면 볼 것

${CHECKS.map((c) => '- ' + c).join('\n')}

## 고쳐 달라기 (같은 대화에 한 줄)

${FIXES.map(([k, t]) => `- ${k}: \`${t}\``).join('\n')}
`);
const TITLE = { redo: (k) => `## 다시 그릴 ${k}마리 — 예전 짜임(라운드 c)까지만\n`, new: (k) => `## 처음 그릴 ${k}마리\n`, done: () => `## 끝난 것\n` };
for (const g of ORDER) {
  const its = breeds.filter((x) => x.group === g);
  md.push(TITLE[g](its.length));
  for (const it of its) {
    if (g === 'done') { md.push(`- ${it.ko} \`${it.id}\` — ${it.result.split('/').pop()}(${it.note})\n`); continue; }
    md.push([`### ${it.ko} \`${it.id}\``, '',
      `첨부 ① \`${it.img}\` ② \`${GUIDE}\` · 저장 \`sian-ref/dog-sheet/${it.save}\`` + (it.note ? `  \n${it.note}` : ''), '',
      '```', it.prompt, '```', ''].join('\n'));
  }
}
fs.writeFileSync(path.join(root, 'sian-ref', 'dog-sheet', 'PROMPTS.md'), md.join('\n').replace(/\r?\n/g, '\n') + '\n');

// ── prompts.json(시안 페이지) ──
const json = { made: '2026-11-30', guide: GUIDE, checks: CHECKS, fixes: FIXES.map(([label, text]) => ({ label, text })), breeds };
fs.writeFileSync(path.join(root, 'sian-ref', 'dog-sheet', 'prompts.json'), JSON.stringify(json, null, 1) + '\n');
const work = breeds.filter((x) => x.group !== 'done').length;
console.log('PROMPTS.md · prompts.json —', work, '마리(끝난 것', breeds.length - work, ')');
