/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The one list of interest topics shared by events and 파티, approved by the user on 2026-12-03 ("22개로 정하고"). A
// post is given zero to three of them, and a User's words one or two (topics.ts). The meanings are part of the prompts,
// so a change to them changes what eval/interests measured.

export interface ListTopic {
  name: string;
  meaning: string;
}

export const LIST_TOPICS: readonly ListTopic[] = [
  { name: 'AI·코딩', meaning: 'AI, data science, programming' },
  {
    name: '진로·취업',
    meaning: 'jobs, internships, cover letters and interviews, choosing a major or graduate school',
  },
  { name: '창업', meaning: "start-ups, investment, founders' talks" },
  { name: '논문·연구', meaning: 'writing and submitting papers, research methods, statistics' },
  { name: '사회·정치', meaning: 'policy, politics, diplomacy, North Korea and unification, law, gender, education' },
  { name: '경제·금융', meaning: 'economics, investing, personal money' },
  { name: '역사·철학', meaning: 'history, philosophy, religion, Korean studies' },
  { name: '책·글쓰기', meaning: 'reading, literature, writing' },
  { name: '환경', meaning: 'climate, ecology, energy transition, zero waste' },
  { name: '의료·생명', meaning: 'medicine, health care, life sciences' },
  { name: '과학·공학', meaning: 'natural science and engineering, such as semiconductors, robots and energy' },
  { name: '공연·음악', meaning: 'concerts, theatre, dance; singing and playing' },
  { name: '미술·사진', meaning: 'exhibitions, drawing, design, photo and video' },
  { name: '만들기', meaning: 'cooking, baking, crafts, makers' },
  { name: '운동', meaning: 'running, ball games, the gym, yoga, hiking, any sport, watching a match' },
  { name: '마음건강', meaning: 'counselling, meditation, stress, relationships' },
  { name: '봉사', meaning: 'volunteering' },
  { name: '외국어·교류', meaning: 'foreign languages, international students, exchange' },
  { name: '친목·축제', meaning: 'festivals, mixers, meeting new people, a casual get-together' },
  { name: '밥·맛집', meaning: 'eating or drinking together, restaurants' },
  { name: '스터디', meaning: 'studying together, exams, certificates' },
  { name: '게임', meaning: 'board games, video games, mystery games' },
];

export const LIST_NAMES: readonly string[] = LIST_TOPICS.map(({ name }) => name);
