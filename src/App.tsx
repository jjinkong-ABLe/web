import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Copy,
  Dna,
  ExternalLink,
  FlaskConical,
  GitBranch,
  Github,
  GraduationCap,
  Layers,
  Linkedin,
  Mail,
  Microscope,
  Sprout,
  User,
} from 'lucide-react';
import {
  academicActivities,
  contactData,
  profileData,
  publications as initialPublications,
  Publication,
  researchProjects,
  ResearchProject,
  skillCategories,
} from './data';
import { Header } from './components/Header';
import { AcademicRichText, AuthorList } from './components/AcademicText';
import { ResearchModal } from './components/ResearchModal';

const getProjectIcon = (iconType: ResearchProject['iconType']) => {
  const iconClass = 'w-4 h-4 text-[#B509AC] dark:text-[#2698BA]';
  switch (iconType) {
    case 'population':
      return <Dna className={iconClass} aria-hidden="true" />;
    case 'bacteria':
      return <Microscope className={iconClass} aria-hidden="true" />;
    case 'fungi':
      return <Sprout className={iconClass} aria-hidden="true" />;
    case 'pangenome':
      return <GitBranch className={iconClass} aria-hidden="true" />;
    default:
      return <FlaskConical className={iconClass} aria-hidden="true" />;
  }
};

const getJournalAbbreviation = (journal: string): string => {
  const map: Record<string, string> = {
    'The Plant Pathology Journal': 'PPJ',
    'Plant Pathology Journal': 'PPJ',
    'Scientific Reports': 'Sci Rep',
    Mycobiology: 'Mycobiology',
  };
  return map[journal] ?? journal;
};

export default function App() {
  const [selectedProject, setSelectedProject] = useState<ResearchProject | null>(null);
  const [publicationList, setPublicationList] = useState<Publication[]>(initialPublications);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [imageLoadError, setImageLoadError] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('about');
  const [lang, setLang] = useState<'ko' | 'en'>(() => {
    if (typeof window === 'undefined') return 'ko';
    const saved = window.localStorage.getItem('lang');
    return saved === 'en' ? 'en' : 'ko';
  });
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const saved = window.localStorage.getItem('theme');
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const isKo = lang === 'ko';
  const hasActivities = academicActivities.length > 0;

  // 다크 모드 클래스 동기화
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      window.localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      window.localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  // 언어 속성 및 로컬 스토리지 동기화
  useEffect(() => {
    document.documentElement.lang = lang;
    window.localStorage.setItem('lang', lang);
  }, [lang]);

  // 현재 보고 있는 섹션 감지 (상단 메뉴 활성화)
  useEffect(() => {
    const sectionIds = [
      'about',
      'publications',
      'research',
      'skills',
      ...(hasActivities ? ['activities'] : []),
      'contact',
    ];

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      // 페이지 최하단 도달 시 Contact 활성화
      if (scrollY + windowHeight >= docHeight - 24) {
        setActiveSection('contact');
        return;
      }

      const offset = 110;
      let current = sectionIds[0];
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (scrollY + offset >= top) {
            current = id;
          }
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasActivities]);

  // 연구실 홈페이지(SCNU-ABLe) 기준 신규 논문 및 DOI 자동 동기화
  useEffect(() => {
    let cancelled = false;
    fetch('/api/publications')
      .then((res) => {
        if (!res.ok) return null;
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) return null;
        return res.json();
      })
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.publications) && data.publications.length > 0) {
          setPublicationList(data.publications);
        }
      })
      .catch(() => {
        // 정적 호스팅 환경 등 백엔드가 없는 경우 src/data.ts 목록을 그대로 사용
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // 논문 연도별 그룹화 및 최신순 정렬
  const publicationsByYear = useMemo(() => {
    const sorted = [...publicationList].sort((a, b) => b.year - a.year);
    const groups: { year: number; items: Publication[] }[] = [];

    for (const pub of sorted) {
      const existing = groups.find((g) => g.year === pub.year);
      if (existing) {
        existing.items.push(pub);
      } else {
        groups.push({ year: pub.year, items: [pub] });
      }
    }
    return groups;
  }, [publicationList]);

  // 외부 학술 프로필(URL이 입력된 항목만 표시)
  const activeExternalProfiles = useMemo(() => {
    const list: { key: string; label: string; url: string }[] = [];
    if (contactData.externalProfiles.googleScholarUrl.trim()) {
      list.push({
        key: 'google-scholar',
        label: 'Google Scholar',
        url: contactData.externalProfiles.googleScholarUrl.trim(),
      });
    }
    if (contactData.externalProfiles.orcidUrl.trim()) {
      list.push({
        key: 'orcid',
        label: 'ORCID',
        url: contactData.externalProfiles.orcidUrl.trim(),
      });
    }
    if (contactData.externalProfiles.researchGateUrl.trim()) {
      list.push({
        key: 'researchgate',
        label: 'ResearchGate',
        url: contactData.externalProfiles.researchGateUrl.trim(),
      });
    }
    return list;
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactData.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = contactData.email;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopiedEmail(true);
        setTimeout(() => setCopiedEmail(false), 2000);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const showProfileImage = Boolean(profileData.profileImageUrl.trim()) && !imageLoadError;

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#1C1C1D] text-[#111827] dark:text-[#E5E7EB] transition-colors duration-150">
      {/* 1. Minimal Top Navbar */}
      <Header
        hasActivities={hasActivities}
        activeSection={activeSection}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'ko' ? 'en' : 'ko'))}
      />

      <main className="flex-1 w-full max-w-[860px] mx-auto px-5 sm:px-8 pt-10 pb-16 sm:pt-14 sm:pb-20 space-y-16">
        {/* ================================================================
         * 2. About Section (al-folio 시그니처 상단 프로필 + 2단 소개)
         * ================================================================ */}
        <section id="about" className="space-y-8">
          {/* Top Title Block */}
          <header className="space-y-2 pb-6 border-b border-[#E5E7EB] dark:border-[#2E2E30]">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <h1 className="text-3xl sm:text-[36px] tracking-tight text-[#111827] dark:text-[#E5E7EB]">
                <span className="font-bold">Jinyong</span>{' '}
                <span className="font-light">Kim</span>
              </h1>
              {isKo && (
                <span className="text-base sm:text-lg font-light text-[#6B7280] dark:text-[#9CA3AF]">
                  {profileData.nameKo}
                </span>
              )}
            </div>

            <p className="text-sm sm:text-[15px] text-[#4B5563] dark:text-[#9CA3AF]">
              <a
                href={contactData.universityUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#B509AC] dark:text-[#2698BA] hover:underline underline-offset-4"
              >
                {isKo ? profileData.departmentKo : profileData.departmentEn}
              </a>
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              <a
                href={contactData.labUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#B509AC] dark:text-[#2698BA] hover:underline underline-offset-4"
              >
                SCNU-ABLe
              </a>
            </p>

            <p className="text-sm sm:text-[15px] text-[#111827] dark:text-[#E5E7EB] pt-0.5">
              Decoding{' '}
              <span className="font-medium text-[#B509AC] dark:text-[#2698BA]">
                Microbial Genomes
              </span>{' '}
              for{' '}
              <span className="font-medium text-[#B509AC] dark:text-[#2698BA]">
                Plant Health
              </span>
            </p>
          </header>

          {/* 2-Column Signature Layout (모바일에서는 사진이 상단에 배치) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-start">
            {/* Left on Desktop / Bottom on Mobile: Bio & Research Interests */}
            <div className="order-2 md:order-1 md:col-span-8 space-y-6 text-[15px] text-[#111827] dark:text-[#E5E7EB] leading-relaxed">
              <p>{isKo ? profileData.heroSummary : profileData.heroSummaryEn}</p>

              {/* Research Fields */}
              <div className="space-y-1.5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
                  Research Fields
                </h2>
                <p className="text-sm sm:text-[15px] text-[#111827] dark:text-[#E5E7EB]">
                  {profileData.researchFields.map((field, idx) => (
                    <React.Fragment key={field.en}>
                      {idx > 0 && (
                        <span
                          className="mx-2 text-[#9CA3AF] dark:text-[#6B7280]"
                          aria-hidden="true"
                        >
                          ·
                        </span>
                      )}
                      {isKo ? (
                        <span>
                          {field.ko}{' '}
                          <span className="text-[#6B7280] dark:text-[#9CA3AF] text-xs sm:text-sm">
                            ({field.en})
                          </span>
                        </span>
                      ) : (
                        <span>{field.en}</span>
                      )}
                    </React.Fragment>
                  ))}
                </p>
              </div>

              {/* 5 Key Research Interests */}
              <div className="space-y-2.5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
                  Research Interests
                </h2>
                <ul className="space-y-2.5 text-sm sm:text-[15px]">
                  {profileData.researchInterests.map((interest) => (
                    <li key={interest.titleEn} className="leading-relaxed">
                      {isKo ? (
                        <>
                          <span className="font-semibold text-[#111827] dark:text-[#E5E7EB]">
                            {interest.titleKo}
                          </span>{' '}
                          <span className="text-xs text-[#B509AC] dark:text-[#2698BA]">
                            ({interest.titleEn})
                          </span>
                        </>
                      ) : (
                        <span className="font-semibold text-[#111827] dark:text-[#E5E7EB]">
                          {interest.titleEn}
                        </span>
                      )}
                      <span className="block text-sm text-[#4B5563] dark:text-[#9CA3AF] mt-0.5">
                        {isKo ? interest.description : interest.descriptionEn}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Long-term Goal */}
              <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#2E2E30] space-y-1.5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
                  Research Goal
                </h2>
                <p className="text-sm sm:text-[15px] text-[#111827] dark:text-[#E5E7EB] leading-relaxed">
                  {isKo ? profileData.longTermGoal : profileData.longTermGoalEn}
                </p>
              </div>
            </div>

            {/* Right on Desktop / Top on Mobile: Profile Photo & Monospace Affiliation Address */}
            <aside className="order-1 md:order-2 md:col-span-4 w-full max-w-[260px] md:max-w-none space-y-3">
              <div
                className={`aspect-[4/5] w-full rounded-sm border border-[#E5E7EB] dark:border-[#2E2E30] bg-white dark:bg-[#242426] overflow-hidden flex flex-col items-center justify-center text-center ${
                  showProfileImage ? '' : 'p-4'
                }`}
              >
                {showProfileImage ? (
                  <img
                    src={profileData.profileImageUrl}
                    alt={
                      isKo
                        ? `${profileData.nameEn} 프로필 사진`
                        : `${profileData.nameEn} profile photo`
                    }
                    referrerPolicy="no-referrer"
                    onError={() => setImageLoadError(true)}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2.5 text-[#6B7280] dark:text-[#9CA3AF]">
                    <div className="w-14 h-14 rounded-full border border-[#E5E7EB] dark:border-[#343438] flex items-center justify-center">
                      <User
                        className="w-7 h-7 text-[#B509AC] dark:text-[#2698BA]"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-xs font-medium text-[#111827] dark:text-[#E5E7EB]">
                        {profileData.nameEn}
                      </p>
                      <p className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                        {isKo ? '프로필 사진 영역' : 'Profile photo'}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <address className="not-italic font-mono-academic text-[11.5px] text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed space-y-0.5">
                <p className="text-[#111827] dark:text-[#E5E7EB] font-medium">
                  {isKo ? profileData.roleLabelKo : profileData.roleLabel}
                </p>
                <p>{profileData.departmentEn}</p>
                <p>
                  {isKo ? profileData.labNameKo : 'Agricultural Bioinformatics Lab'} (
                  <a
                    href={contactData.labUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#B509AC] dark:text-[#2698BA] hover:underline underline-offset-2"
                  >
                    SCNU-ABLe
                  </a>
                  )
                </p>
              </address>
            </aside>
          </div>
        </section>

        {/* ================================================================
         * 3. Publications Section (al-folio 논문 리스트 스타일)
         * ================================================================ */}
        <section id="publications" className="space-y-6 pt-2">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111827] dark:text-[#E5E7EB]">
            Publications
          </h2>

          <div className="space-y-8">
            {publicationsByYear.map((group) => (
              <div key={group.year} className="space-y-5">
                {/* Year Divider */}
                <div className="flex items-center justify-end border-b border-[#E5E7EB] dark:border-[#2E2E30] pb-1.5">
                  <span className="font-mono-academic text-base font-medium text-[#6B7280] dark:text-[#9CA3AF] tabular-nums">
                    {group.year}
                  </span>
                </div>

                {/* Publication Entries */}
                <ol className="space-y-6">
                  {group.items.map((pub) => {
                    const hasDoi = Boolean(pub.doi && pub.doi.trim());
                    const badgeLabel = getJournalAbbreviation(pub.journal);

                    return (
                      <li
                        key={pub.id}
                        className="flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-5"
                      >
                        {/* Left Journal Abbreviation Badge */}
                        <div className="sm:w-24 shrink-0 pt-0.5">
                          <span className="inline-block px-2 py-0.5 text-[11px] font-medium tracking-tight bg-[#B509AC] dark:bg-[#2698BA] text-white rounded-sm whitespace-nowrap shadow-xs">
                            {badgeLabel}
                          </span>
                        </div>

                        {/* Right Bibliographic Content */}
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <h3 className="text-[15px] sm:text-base font-semibold text-[#111827] dark:text-[#E5E7EB] leading-snug">
                            <AcademicRichText text={pub.title} />
                          </h3>

                          <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF] leading-relaxed">
                            <AuthorList authors={pub.authors} highlightName={profileData.nameEn} />
                          </p>

                          <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF]">
                            <em className="italic text-[#111827] dark:text-[#E5E7EB]">
                              {pub.journal}
                            </em>
                            {pub.details ? `, ${pub.details}` : ''}, {pub.year}.
                          </p>

                          {hasDoi && (
                            <div className="pt-1">
                              <a
                                href={pub.doi}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wide text-[#111827] dark:text-[#E5E7EB] border border-[#111827]/25 dark:border-[#E5E7EB]/25 hover:bg-[#B509AC] hover:border-[#B509AC] hover:text-white dark:hover:bg-[#2698BA] dark:hover:border-[#2698BA] dark:hover:text-white rounded-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B509AC] dark:focus-visible:ring-[#2698BA]"
                              >
                                <span>DOI</span>
                                <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                              </a>
                            </div>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </div>
        </section>

        {/* ================================================================
         * 4. Research Section (Thin 1px Border Cards + Detail Modal)
         * ================================================================ */}
        <section id="research" className="space-y-6 pt-2">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111827] dark:text-[#E5E7EB]">
              Research
            </h2>
            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              {isKo
                ? '카드를 클릭하면 연구 목적, 대상 및 상세 내용을 확인할 수 있습니다.'
                : 'Click a card to view the research objective, target organism, and analysis methods.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {researchProjects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => setSelectedProject(project)}
                className="group text-left bg-white dark:bg-[#1C1C1D] border border-[#E5E7EB] dark:border-[#2E2E30] hover:border-[#B509AC] dark:hover:border-[#2698BA] rounded-sm p-5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B509AC] dark:focus-visible:ring-[#2698BA] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3 w-full">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                      {getProjectIcon(project.iconType)}
                      <span>{isKo ? project.status : project.statusEn}</span>
                    </span>
                    <ArrowRight
                      className="w-3.5 h-3.5 text-[#6B7280] dark:text-[#9CA3AF] group-hover:text-[#B509AC] dark:group-hover:text-[#2698BA] transition-colors duration-150"
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="text-[15px] sm:text-base font-semibold text-[#111827] dark:text-[#E5E7EB] group-hover:text-[#B509AC] dark:group-hover:text-[#2698BA] transition-colors duration-150 leading-snug">
                    <AcademicRichText text={isKo ? project.title : project.titleEn} />
                  </h3>
                </div>

                <div className="w-full pt-3 border-t border-[#E5E7EB] dark:border-[#2E2E30] text-xs text-[#6B7280] dark:text-[#9CA3AF] flex flex-wrap gap-x-2 gap-y-1">
                  {project.keywords.slice(0, 3).map((kw, idx) => (
                    <React.Fragment key={idx}>
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <span>
                        <AcademicRichText text={kw} />
                      </span>
                    </React.Fragment>
                  ))}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* ================================================================
         * 5. Skills Section (Clean Text Tags under Category Headings)
         * ================================================================ */}
        <section id="skills" className="space-y-6 pt-2">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111827] dark:text-[#E5E7EB]">
            Skills
          </h2>

          <div className="space-y-6 border-t border-[#E5E7EB] dark:border-[#2E2E30] pt-5">
            {skillCategories.map((cat) => {
              const items = isKo ? cat.items : (cat.itemsEn ?? cat.items);
              return (
                <div
                  key={cat.id}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
                >
                  <div className="sm:col-span-4">
                    <h3 className="text-sm font-semibold text-[#111827] dark:text-[#E5E7EB]">
                      {cat.categoryTitle}
                    </h3>
                    <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                      {isKo ? cat.categorySubtitle : cat.categorySubtitleEn}
                    </p>
                  </div>

                  <div className="sm:col-span-8 flex flex-wrap gap-2">
                    {items.map((skill) => (
                      <span
                        key={skill}
                        className="inline-block px-2.5 py-1 text-xs sm:text-[13px] text-[#111827] dark:text-[#E5E7EB] border border-[#E5E7EB] dark:border-[#2E2E30] rounded-sm"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ================================================================
         * 6. Academic Activities (조건부 렌더링: 데이터 1건 이상일 때만 표시)
         * ================================================================ */}
        {hasActivities && (
          <section id="activities" className="space-y-6 pt-2">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111827] dark:text-[#E5E7EB]">
              Activities
            </h2>

            <div className="space-y-6 border-t border-[#E5E7EB] dark:border-[#2E2E30] pt-5">
              {(['학회 포스터 발표', '수상 및 자격증'] as const).map((categoryName) => {
                const items = academicActivities.filter((a) => a.category === categoryName);
                if (items.length === 0) return null;

                const categoryLabel = isKo
                  ? categoryName
                  : categoryName === '학회 포스터 발표'
                  ? 'Conference Presentations'
                  : 'Awards & Certifications';

                return (
                  <div key={categoryName} className="space-y-3">
                    <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B509AC] dark:text-[#2698BA]">
                      {categoryName === '학회 포스터 발표' ? (
                        <Layers className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Award className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>{categoryLabel}</span>
                    </h3>

                    <ul className="space-y-3">
                      {items.map((item) => {
                        const titleText = isKo ? item.title : (item.titleEn ?? item.title);
                        const orgText = isKo
                          ? item.organization
                          : (item.organizationEn ?? item.organization);
                        const descText = isKo
                          ? item.description
                          : (item.descriptionEn ?? item.description);

                        return (
                          <li
                            key={item.id}
                            className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4 text-sm"
                          >
                            <div>
                              <p className="font-medium text-[#111827] dark:text-[#E5E7EB]">
                                <AcademicRichText text={titleText} />
                              </p>
                              <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                                {orgText}
                                {descText ? ` · ${descText}` : ''}
                              </p>
                            </div>
                            <span className="font-mono-academic text-xs text-[#6B7280] dark:text-[#9CA3AF] tabular-nums shrink-0">
                              {item.date}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ================================================================
         * 7. Contact Section (Clean Icon + Accent Links)
         * ================================================================ */}
        <section id="contact" className="space-y-6 pt-2">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111827] dark:text-[#E5E7EB]">
            Contact
          </h2>

          <div className="border-t border-[#E5E7EB] dark:border-[#2E2E30] pt-5 space-y-3.5 text-sm">
            {/* Email + One-click Copy */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Mail
                  className="w-4 h-4 text-[#B509AC] dark:text-[#2698BA] shrink-0"
                  aria-hidden="true"
                />
                <span className="text-[#6B7280] dark:text-[#9CA3AF] w-20 shrink-0">Email</span>
                <a
                  href={`mailto:${contactData.email}`}
                  className="text-[#B509AC] dark:text-[#2698BA] hover:underline underline-offset-4 truncate"
                >
                  {contactData.email}
                </a>
              </div>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#111827] dark:text-[#E5E7EB] border border-[#E5E7EB] dark:border-[#2E2E30] hover:bg-[#B509AC] hover:border-[#B509AC] hover:text-white dark:hover:bg-[#2698BA] dark:hover:border-[#2698BA] dark:hover:text-white rounded-sm transition-colors duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B509AC] dark:focus-visible:ring-[#2698BA]"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isKo ? '복사됨' : 'Copied'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isKo ? '복사' : 'Copy'}</span>
                  </>
                )}
              </button>
            </div>

            {/* GitHub */}
            <div className="flex items-center gap-3">
              <Github
                className="w-4 h-4 text-[#B509AC] dark:text-[#2698BA] shrink-0"
                aria-hidden="true"
              />
              <span className="text-[#6B7280] dark:text-[#9CA3AF] w-20 shrink-0">GitHub</span>
              <a
                href={contactData.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#B509AC] dark:text-[#2698BA] hover:underline underline-offset-4 truncate"
              >
                <span className="truncate">{contactData.githubUrl}</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
            </div>

            {/* LinkedIn */}
            {contactData.linkedinUrl.trim() && (
              <div className="flex items-center gap-3">
                <Linkedin
                  className="w-4 h-4 text-[#B509AC] dark:text-[#2698BA] shrink-0"
                  aria-hidden="true"
                />
                <span className="text-[#6B7280] dark:text-[#9CA3AF] w-20 shrink-0">LinkedIn</span>
                <a
                  href={contactData.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#B509AC] dark:text-[#2698BA] hover:underline underline-offset-4 truncate"
                >
                  <span className="truncate">
                    {isKo ? 'Jinyong Kim · LinkedIn 프로필' : 'Jinyong Kim · LinkedIn Profile'}
                  </span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
              </div>
            )}

            {/* Lab (SCNU-ABLe) */}
            <div className="flex items-center gap-3">
              <FlaskConical
                className="w-4 h-4 text-[#B509AC] dark:text-[#2698BA] shrink-0"
                aria-hidden="true"
              />
              <span className="text-[#6B7280] dark:text-[#9CA3AF] w-20 shrink-0">Lab</span>
              <a
                href={contactData.labUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#B509AC] dark:text-[#2698BA] hover:underline underline-offset-4"
              >
                <span>
                  {isKo
                    ? `${profileData.labNameKo} (SCNU-ABLe)`
                    : 'Agricultural Bioinformatics Lab (SCNU-ABLe)'}
                </span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
            </div>

            {/* Department / University */}
            <div className="flex items-center gap-3">
              <GraduationCap
                className="w-4 h-4 text-[#B509AC] dark:text-[#2698BA] shrink-0"
                aria-hidden="true"
              />
              <span className="text-[#6B7280] dark:text-[#9CA3AF] w-20 shrink-0">Affiliation</span>
              <a
                href={contactData.universityUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#B509AC] dark:text-[#2698BA] hover:underline underline-offset-4"
              >
                <span>{isKo ? profileData.departmentKo : profileData.departmentEn}</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
            </div>

            {/* External Academic Profiles (URL이 입력된 경우에만 자동 표시) */}
            {activeExternalProfiles.length > 0 && (
              <div className="pt-3 flex flex-wrap items-center gap-2">
                {activeExternalProfiles.map((profile) => (
                  <a
                    key={profile.key}
                    href={profile.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#111827] dark:text-[#E5E7EB] border border-[#E5E7EB] dark:border-[#2E2E30] hover:bg-[#B509AC] hover:border-[#B509AC] hover:text-white dark:hover:bg-[#2698BA] dark:hover:border-[#2698BA] dark:hover:text-white rounded-sm transition-colors duration-150"
                  >
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{profile.label}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* ================================================================
       * Footer (Thin Top Divider + Copyright)
       * ================================================================ */}
      <footer className="border-t border-[#E5E7EB] dark:border-[#2E2E30] bg-white dark:bg-[#1C1C1D] transition-colors duration-150">
        <div className="max-w-[860px] mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          <p>© 2026 {profileData.nameEn}. Powered by React &amp; Tailwind CSS.</p>
          <p>
            Fonts: Plus Jakarta Sans, Noto Sans KR, Source Serif 4, JetBrains Mono · Icons: Lucide
          </p>
        </div>
      </footer>

      {/* Research Project Detail Modal */}
      <ResearchModal
        project={selectedProject}
        lang={lang}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
