/* ============================================================================
 * [연구자 포트폴리오 데이터 파일 - src/data.ts]
 * ----------------------------------------------------------------------------
 * 이 파일은 웹사이트의 모든 텍스트, 연구 프로젝트, 논문, 기술 스택, 학술 활동,
 * 연락처 정보를 관리하는 곳입니다.
 *
 * [수정 및 추가 방법 안내 (비전공자용)]
 * 1. 생물 학명이나 저널명처럼 이탤릭체(기울임꼴)로 표시해야 하는 단어는
 *    단어 앞뒤를 별표(*)로 감싸 주세요.
 *    예) '*Magnaporthe oryzae*' -> 화면에 Magnaporthe oryzae(이탤릭)로 자동 변환
 * 2. 연구 프로젝트나 논문을 새로 추가하고 싶을 때는, 대괄호 [ ... ] 안에서
 *    기존 항목 중괄호 { ... }, 한 블록을 통째로 복사한 뒤 쉼표(,)로 구분해
 *    붙여넣고 내용만 수정하시면 됩니다.
 * 3. 빈 문자열('')로 두면 화면에 표시되지 않도록 설계된 항목(예: DOI, 링크,
 *    Google Scholar, ORCID 등)은 URL을 입력하는 즉시 버튼이 자동으로 나타납니다.
 * ============================================================================ */

export interface ProfileData {
  nameEn: string;
  nameKo: string;
  roleLabel: string;
  roleLabelKo: string;
  departmentKo: string;
  departmentEn: string;
  universityKo: string;
  universityEn: string;
  labNameKo: string;
  labNameEn: string;
  slogan: string;
  heroSummary: string;
  heroSummaryEn: string;
  profileImageUrl: string;
  researchFields: {
    ko: string;
    en: string;
  }[];
  researchInterests: {
    titleKo: string;
    titleEn: string;
    description: string;
    descriptionEn: string;
  }[];
  longTermGoal: string;
  longTermGoalEn: string;
}

export interface ResearchProject {
  /** 고유 식별자 (겹치지 않는 영문/숫자 아이디) */
  id: string;
  /** 아이콘 종류: 'population' | 'bacteria' | 'fungi' | 'pangenome' */
  iconType: 'population' | 'bacteria' | 'fungi' | 'pangenome';
  /** 프로젝트 제목 (학명은 *학명* 형태로 감싸면 자동 이탤릭 처리됩니다) */
  title: string;
  titleEn: string;
  /** 진행 상태 (예: '진행 중', '완료') */
  status: string;
  statusEn: string;
  /** 카드 앞면에 표시할 핵심 키워드 2~3개 */
  keywords: string[];
  /** [모달] 연구 목적 (미확정 시 '[추후 입력]' 유지) */
  objective: string;
  objectiveEn: string;
  /** [모달] 연구 대상 (학명은 *학명* 형태로 입력) */
  target: string;
  targetEn: string;
  /** [모달] 주요 분석 방법 (미확정 시 '[추후 입력]' 유지) */
  methods: string;
  methodsEn: string;
  /** [모달] 관련 링크 (없으면 빈 배열 []로 두면 화면에 표시되지 않습니다) */
  links?: {
    label: string;
    labelEn?: string;
    url: string;
  }[];
}

export interface Publication {
  /** 고유 식별자 */
  id: string;
  /** 저자 목록 (쉼표로 구분. 'Jinyong Kim'은 화면에서 자동으로 굵게 강조됩니다) */
  authors: string;
  /** 출판 연도 (숫자. 최신 연도순으로 자동 정렬됩니다) */
  year: number;
  /** 논문 제목 (학명은 *학명* 형태로 입력하면 자동 이탤릭 처리됩니다) */
  title: string;
  /** 저널명 (화면에서 자동으로 이탤릭 처리됩니다) */
  journal: string;
  /** 권/호/페이지 또는 온라인 게재일 등 세부 서지 정보 (없으면 '' 입력) */
  details?: string;
  /** DOI 전체 URL (입력 시에만 'DOI' 버튼이 생성됩니다. 없으면 '' 입력) */
  doi?: string;
}

export interface SkillCategory {
  id: string;
  categoryTitle: string;
  categorySubtitle: string;
  categorySubtitleEn: string;
  items: string[];
  itemsEn?: string[];
}

export interface AcademicActivity {
  /** 고유 식별자 */
  id: string;
  /** 카테고리: 반드시 '학회 포스터 발표' 또는 '수상 및 자격증' 중 하나를 입력 */
  category: '학회 포스터 발표' | '수상 및 자격증';
  /** 발표명 또는 수상/자격증명 */
  title: string;
  titleEn?: string;
  /** 학회명 또는 수여 기관 */
  organization: string;
  organizationEn?: string;
  /** 연도 및 월 (예: '2026.10') */
  date: string;
  /** 간단한 설명 (선택 사항) */
  description?: string;
  descriptionEn?: string;
}

export interface ContactData {
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  universityUrl: string;
  labUrl: string;
  /** 아래 학술 프로필들은 URL을 입력하면 화면에 아이콘 버튼이 자동으로 표시됩니다 */
  externalProfiles: {
    googleScholarUrl: string;
    orcidUrl: string;
    researchGateUrl: string;
  };
}

/* ----------------------------------------------------------------------------
 * 1. 연구자 기본 정보 및 About Me
 * ---------------------------------------------------------------------------- */
export const profileData: ProfileData = {
  nameEn: 'Jinyong Kim',
  nameKo: '김진용',
  roleLabel: 'Undergraduate Researcher',
  roleLabelKo: '학부연구생',
  departmentKo: '국립순천대학교 농생명과학과',
  departmentEn: 'Department of Agricultural Life Sciences, Sunchon National University',
  universityKo: '국립순천대학교',
  universityEn: 'Sunchon National University',
  labNameKo: '농업생물정보학연구실',
  labNameEn: 'SCNU-ABLe (Agricultural Bioinformatics Lab)',
  slogan: 'Decoding Microbial Genomes for Plant Health',
  heroSummary:
    '유전체 데이터와 생물정보학을 활용하여 식물과 병원체의 상호작용을 이해하고, 지속 가능한 농업을 위한 연구를 수행합니다.',
  heroSummaryEn:
    'I investigate plant–pathogen interactions using genomic data and bioinformatics to support sustainable agriculture and plant health.',
  // 프로필 사진 경로: public 폴더에 사진을 넣은 뒤 '/profile.jpg' 처럼 경로를 입력하면
  // 임시 플레이스홀더 대신 실제 사진이 표시됩니다. (비워두면 깔끔한 기본 플레이스홀더 표시)
  profileImageUrl: '/assets/aistudio/_d_9ad532fd.jpg',
  researchFields: [
    { ko: '생물정보학', en: 'Bioinformatics' },
    { ko: '유전체학', en: 'Genomics' },
    { ko: '식물의학', en: 'Plant Medicine' },
    { ko: '식물병리학', en: 'Plant Pathology' },
  ],
  researchInterests: [
    {
      titleKo: '식물병원균 비교유전체 분석',
      titleEn: 'Comparative Genomics of Plant Pathogens',
      description: '병원균 종 및 계통 간 유전체 구조 변이와 병원성 인자 레퍼토리를 비교 분석합니다.',
      descriptionEn:
        'Comparing genome structural variations and pathogenicity factor repertoires across pathogen species and lineages.',
    },
    {
      titleKo: '집단유전체 및 범유전체 분석',
      titleEn: 'Population Genomics & Pan-genome Analysis',
      description: '집단 수준에서의 유전적 다양성과 핵심·부속 유전체(Core & Accessory Genome) 구성을 탐색합니다.',
      descriptionEn:
        'Exploring genetic diversity at the population level and characterizing core and accessory genome architectures.',
    },
    {
      titleKo: '식물-병원체 상호작용',
      titleEn: 'Plant–Pathogen Interactions',
      description: '숙주 식물과 병원체 간의 분자적 상호작용 및 병원성 발현 기작을 오믹스 관점에서 이해합니다.',
      descriptionEn:
        'Understanding molecular interactions and virulence mechanisms between host plants and pathogens from an omics perspective.',
    },
    {
      titleKo: '농업 오믹스 데이터베이스 구축',
      titleEn: 'Agricultural Omics Database Construction',
      description: '농생명 유전체·전사체 데이터를 체계적으로 통합하고 재현 가능하게 탐색할 수 있는 기반을 연구합니다.',
      descriptionEn:
        'Developing structured and reproducible frameworks to integrate and explore agricultural genomic and transcriptomic datasets.',
    },
    {
      titleKo: 'AI 기반 식물병 진단 및 예측',
      titleEn: 'AI-driven Plant Disease Diagnosis & Prediction',
      description: '인공지능과 지식 그래프를 접목해 식물병 감별 진단 및 발생 예측 정확도를 높이는 방법을 탐구합니다.',
      descriptionEn:
        'Integrating artificial intelligence and knowledge graphs to improve differential diagnosis and outbreak prediction of plant diseases.',
    },
  ],
  longTermGoal:
    '학부 과정을 통해 다진 생물정보학 및 식물병리학 기초 역량을 바탕으로 대학원에 진학하여, 식물병원체 유전체 해독과 데이터 기반 병해 관리 체계 구축에 기여하는 연구자로 성장하고자 합니다.',
  longTermGoalEn:
    'Building on my undergraduate foundation in bioinformatics and plant pathology, I aim to pursue graduate studies to decode plant pathogen genomes and contribute to data-driven plant disease management systems.',
};

/* ----------------------------------------------------------------------------
 * 2. 연구 프로젝트 (Research Projects)
 * - 카드 클릭 시 모달 팝업이 열립니다.
 * - 새 프로젝트를 추가하려면 아래 { ... }, 블록을 복사하여 배열에 추가하세요.
 * - 미공개 결과나 확인되지 않은 분석 방법은 '[추후 입력]' 상태를 유지하세요.
 * ---------------------------------------------------------------------------- */
export const researchProjects: ResearchProject[] = [
  {
    id: 'magnaporthe-population',
    iconType: 'population',
    title: '벼 도열병균(*Magnaporthe oryzae*) 집단유전체 분석',
    titleEn: 'Population Genomics of the Rice Blast Fungus (*Magnaporthe oryzae*)',
    status: '진행 중',
    statusEn: 'Ongoing',
    keywords: ['Population Genomics', 'SNP & Variant Analysis', '*Magnaporthe oryzae*'],
    objective: '[추후 입력]',
    objectiveEn: '[To be updated]',
    target: '벼 도열병균 (*Magnaporthe oryzae*)',
    targetEn: 'Rice blast fungus (*Magnaporthe oryzae*)',
    methods: '[추후 입력]',
    methodsEn: '[To be updated]',
    links: [],
  },
  {
    id: 'dickeya-comparative',
    iconType: 'bacteria',
    title: '식물병원세균 *Dickeya*속 비교유전체 분석',
    titleEn: 'Comparative Genomics of Plant-Pathogenic *Dickeya* Species',
    status: '진행 중',
    statusEn: 'Ongoing',
    keywords: ['Comparative Genomics', 'Plant Bacteriology', '*Dickeya* spp.'],
    objective: '[추후 입력]',
    objectiveEn: '[To be updated]',
    target: '식물병원세균 *Dickeya*속 (*Dickeya* spp.)',
    targetEn: 'Plant-pathogenic bacteria (*Dickeya* spp.)',
    methods: '[추후 입력]',
    methodsEn: '[To be updated]',
    links: [],
  },
  {
    id: 'talaromyces-phylogenomics',
    iconType: 'fungi',
    title: '*Talaromyces purpureogenus* 유전체 및 계통유전체 분석',
    titleEn: 'Genome and Phylogenomic Analysis of *Talaromyces purpureogenus*',
    status: '진행 중',
    statusEn: 'Ongoing',
    keywords: ['Genome Assembly', 'Phylogenomics', '*Talaromyces purpureogenus*'],
    objective: '[추후 입력]',
    objectiveEn: '[To be updated]',
    target: '*Talaromyces purpureogenus*',
    targetEn: '*Talaromyces purpureogenus*',
    methods: '[추후 입력]',
    methodsEn: '[To be updated]',
    links: [],
  },
  {
    id: 'lentinula-pangenome',
    iconType: 'pangenome',
    title: '표고버섯(*Lentinula edodes*) 범유전체 및 유전변이 분석',
    titleEn: 'Pan-genome and Genetic Variation Analysis of Shiitake (*Lentinula edodes*)',
    status: '진행 중',
    statusEn: 'Ongoing',
    keywords: ['Pan-genome Analysis', 'Genetic Variation', '*Lentinula edodes*'],
    objective: '[추후 입력]',
    objectiveEn: '[To be updated]',
    target: '표고버섯 (*Lentinula edodes*)',
    targetEn: 'Shiitake mushroom (*Lentinula edodes*)',
    methods: '[추후 입력]',
    methodsEn: '[To be updated]',
    links: [],
  },
];

/* ----------------------------------------------------------------------------
 * 3. 논문 실적 (Publications)
 * - 화면에서는 연도(year) 기준 최신순으로 자동 정렬됩니다.
 * - 저자 목록 내 'Jinyong Kim'은 자동으로 볼드(<strong>) 강조됩니다.
 * - 제목 안의 생물 학명은 *학명* 형태로 감싸면 자동으로 이탤릭 처리됩니다.
 * - journal은 전체가 자동으로 이탤릭(<em>) 처리됩니다.
 * - doi에 URL을 입력한 논문만 'DOI' 외부 링크 버튼이 나타납니다.
 * ---------------------------------------------------------------------------- */
export const publications: Publication[] = [
  {
    id: 'pub-2026-ppj-vlm',
    authors:
      'Byungheon Choi, Yoeguang Hue, Yebin Nam, Jinyong Kim, Chaemin Lim, Jinsung Kim, Hyun Sim, Chulyoung Park, Ki-Tae Kim',
    year: 2026,
    title:
      'Benchmarking local vision-language models and knowledge-graph-assisted differential diagnosis of plant diseases.',
    journal: 'The Plant Pathology Journal',
    details: 'PPJ.FT.09.2026.0128. (Published online: November 2, 2026)',
    doi: 'https://doi.org/10.5423/PPJ.FT.09.2026.0128',
  },
  {
    id: 'pub-2026-ppj-asia',
    authors: 'Ki-Tae Kim, Yoeguang Hue, Yebin Nam, Byungheon Choi, Jinyong Kim',
    year: 2026,
    title: 'Major plant diseases and regional plant health priorities in Asia.',
    journal: 'The Plant Pathology Journal',
    details: '',
    doi: 'https://doi.org/10.5423/PPJ.RW.07.2026.0104',
  },
  {
    id: 'pub-2026-srep-kj201',
    authors:
      'Hyunjung Chung, Yebin Nam, Yoeguang Hue, Jinyong Kim, Byungheon Choi, Sunmin An, Jaeho Ko, Yong-Hwan Lee, Sook-Young Park, Ki-Tae Kim',
    year: 2026,
    title:
      'Chromosome-resolved genome of the rice blast fungus *Magnaporthe oryzae* KJ201 enables comparative analysis of genome architecture and pathogenicity-associated loci.',
    journal: 'Scientific Reports',
    details: '',
    doi: 'https://doi.org/10.1038/s41598-026-78500-7',
  },
  {
    id: 'pub-2026-mycobiology-xylaria',
    authors:
      'Yebin Nam, Yoeguang Hue, Sunmin An, Jongbum Jeon, Jinyong Kim, Sook-Young Park, Soonok Kim, Won-Jae Chi, Ki-Tae Kim',
    year: 2026,
    title:
      'Comparative transcriptome analysis of *Xylaria grammica* under light and dark conditions reveals dark-responsive activation of a patulin-like locus involved in grammicin biosynthesis.',
    journal: 'Mycobiology',
    details: '54(3): 346–361',
    doi: 'https://doi.org/10.1080/12298093.2026.2674329',
  },
];

/* ----------------------------------------------------------------------------
 * 4. 기술 및 분석 역량 (Skills)
 * - 3개 카테고리 카드에 태그(Chip) 형태로 표시됩니다.
 * ---------------------------------------------------------------------------- */
export const skillCategories: SkillCategory[] = [
  {
    id: 'computing',
    categoryTitle: 'Computing & Programming',
    categorySubtitle: '프로그래밍 및 분석 환경',
    categorySubtitleEn: 'Programming & Analysis Environment',
    items: ['Linux / Bash', 'Python', 'R'],
  },
  {
    id: 'genomics',
    categoryTitle: 'Genomics & Bioinformatics',
    categorySubtitle: '유전체 및 생물정보학 분석',
    categorySubtitleEn: 'Genomics & Bioinformatics Analysis',
    items: [
      'Genome Assembly',
      'Genome Annotation',
      'Comparative Genomics',
      'Phylogenomics',
      'Pan-genome Analysis',
      'SNP & Variant Analysis',
    ],
  },
  {
    id: 'ai-data',
    categoryTitle: 'AI & Data Science',
    categorySubtitle: '인공지능 및 데이터 응용',
    categorySubtitleEn: 'AI & Data Applications',
    items: ['AI 및 데이터 분석'],
    itemsEn: ['AI & Data Analysis'],
  },
];

/* ----------------------------------------------------------------------------
 * 5. 학술 활동 (Academic Activities) - 조건부 렌더링
 * - 현재는 비어 있으므로([], 0건) 상단 메뉴('Activities')와 섹션이 모두 숨겨집니다.
 * - 추후 학회 포스터 발표나 수상 및 자격증 내역이 생기면 아래 예시 주석을 참고하여
 *   객체를 추가하세요. 1건 이상 추가되면 메뉴와 섹션이 자동으로 표시됩니다.
 *
 * [추가 예시]
 * {
 *   id: 'act-2026-kspp',
 *   category: '학회 포스터 발표',
 *   title: '발표 제목을 여기에 입력하세요 (*Magnaporthe oryzae* 등 이탤릭 가능)',
 *   organization: '한국식물병리학회 (KSPP)',
 *   date: '2026.10',
 *   description: '추계학술대회 포스터 발표',
 * },
 * ---------------------------------------------------------------------------- */
export const academicActivities: AcademicActivity[] = [];

/* ----------------------------------------------------------------------------
 * 6. 연락처 및 외부 프로필 (Contact & External Profiles)
 * - externalProfiles 안의 URL을 입력하면 Contact 섹션에 해당 아이콘 버튼이
 *   자동으로 나타납니다.
 * ---------------------------------------------------------------------------- */
export const contactData: ContactData = {
  email: 'rlawlsdyd354@naver.com',
  githubUrl: 'https://github.com/jjinkong-ABLe',
  linkedinUrl: 'https://www.linkedin.com/in/%EC%B0%90%EC%BD%A9-undefined-248055445/',
  universityUrl: 'https://www.scnu.ac.kr/agroscience/main.do',
  labUrl: 'https://www.scnu-able.net/home',
  externalProfiles: {
    googleScholarUrl: '', // 예: 'https://scholar.google.com/citations?user=...'
    orcidUrl: 'https://orcid.org/0009-0008-9327-8509',
    researchGateUrl: '',  // 예: 'https://www.researchgate.net/profile/...'
  },
};
