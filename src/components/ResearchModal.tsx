import React, { useEffect, useRef } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { ResearchProject } from '../data';
import { AcademicRichText } from './AcademicText';

interface ResearchModalProps {
  project: ResearchProject | null;
  lang: 'ko' | 'en';
  onClose: () => void;
}

export const ResearchModal: React.FC<ResearchModalProps> = ({ project, lang, onClose }) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  const isKo = lang === 'ko';
  const hasLinks = Boolean(project.links && project.links.length > 0);
  const titleText = isKo ? project.title : project.titleEn;
  const statusText = isKo ? project.status : project.statusEn;
  const objectiveText = isKo ? project.objective : project.objectiveEn;
  const targetText = isKo ? project.target : project.targetEn;
  const methodsText = isKo ? project.methods : project.methodsEn;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="research-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-white dark:bg-[#1C1C1D] rounded-sm border border-[#E5E7EB] dark:border-[#343438] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5E7EB] dark:border-[#2E2E30]">
          <div className="space-y-1.5">
            <span className="inline-block px-2 py-0.5 text-[11px] font-medium bg-[#B509AC] dark:bg-[#2698BA] text-white rounded-sm">
              {statusText}
            </span>
            <h3
              id="research-modal-title"
              className="text-lg sm:text-xl font-semibold text-[#111827] dark:text-[#E5E7EB] leading-snug"
            >
              <AcademicRichText text={titleText} />
            </h3>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={isKo ? '팝업 닫기' : 'Close dialog'}
            className="inline-flex items-center justify-center w-8 h-8 rounded-sm text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#B509AC] dark:hover:text-[#2698BA] transition-colors duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B509AC] dark:focus-visible:ring-[#2698BA]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Structured Details (본인 기여도 항목 제외) */}
        <dl className="mt-5 space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-4">
            <dt className="font-medium text-[#B509AC] dark:text-[#2698BA]">
              {isKo ? '연구 목적' : 'Objective'}
            </dt>
            <dd className="sm:col-span-3 text-[#111827] dark:text-[#E5E7EB] leading-relaxed">
              <AcademicRichText text={objectiveText} />
            </dd>
          </div>

          <div className="pt-3.5 border-t border-[#E5E7EB] dark:border-[#2E2E30] grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-4">
            <dt className="font-medium text-[#B509AC] dark:text-[#2698BA]">
              {isKo ? '연구 대상' : 'Target'}
            </dt>
            <dd className="sm:col-span-3 text-[#111827] dark:text-[#E5E7EB] leading-relaxed">
              <AcademicRichText text={targetText} />
            </dd>
          </div>

          <div className="pt-3.5 border-t border-[#E5E7EB] dark:border-[#2E2E30] grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-4">
            <dt className="font-medium text-[#B509AC] dark:text-[#2698BA]">
              {isKo ? '주요 분석 방법' : 'Methods'}
            </dt>
            <dd className="sm:col-span-3 text-[#111827] dark:text-[#E5E7EB] leading-relaxed">
              <AcademicRichText text={methodsText} />
            </dd>
          </div>

          <div className="pt-3.5 border-t border-[#E5E7EB] dark:border-[#2E2E30] grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-4">
            <dt className="font-medium text-[#B509AC] dark:text-[#2698BA]">
              {isKo ? '진행 상태' : 'Status'}
            </dt>
            <dd className="sm:col-span-3 text-[#111827] dark:text-[#E5E7EB]">{statusText}</dd>
          </div>

          <div className="pt-3.5 border-t border-[#E5E7EB] dark:border-[#2E2E30] grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-4">
            <dt className="font-medium text-[#B509AC] dark:text-[#2698BA]">
              {isKo ? '핵심 키워드' : 'Keywords'}
            </dt>
            <dd className="sm:col-span-3 flex flex-wrap gap-1.5">
              {project.keywords.map((kw, i) => (
                <span
                  key={i}
                  className="inline-flex items-center px-2 py-0.5 rounded-sm text-xs text-[#6B7280] dark:text-[#9CA3AF] border border-[#E5E7EB] dark:border-[#2E2E30]"
                >
                  <AcademicRichText text={kw} />
                </span>
              ))}
            </dd>
          </div>

          {hasLinks && (
            <div className="pt-3.5 border-t border-[#E5E7EB] dark:border-[#2E2E30] grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-4">
              <dt className="font-medium text-[#B509AC] dark:text-[#2698BA]">
                {isKo ? '관련 링크' : 'Links'}
              </dt>
              <dd className="sm:col-span-3 flex flex-wrap gap-2">
                {project.links!.map((link, idx) => (
                  <a
                    key={idx}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium text-[#111827] dark:text-[#E5E7EB] border border-[#E5E7EB] dark:border-[#343438] hover:bg-[#B509AC] hover:border-[#B509AC] hover:text-white dark:hover:bg-[#2698BA] dark:hover:border-[#2698BA] dark:hover:text-white rounded-sm transition-colors duration-150"
                  >
                    <span>{isKo ? link.label : (link.labelEn ?? link.label)}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </dd>
            </div>
          )}
        </dl>

        {/* Bottom Close Action */}
        <div className="mt-7 pt-4 border-t border-[#E5E7EB] dark:border-[#2E2E30] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-medium text-[#111827] dark:text-[#E5E7EB] border border-[#E5E7EB] dark:border-[#343438] hover:bg-[#B509AC] hover:border-[#B509AC] hover:text-white dark:hover:bg-[#2698BA] dark:hover:border-[#2698BA] dark:hover:text-white rounded-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B509AC] dark:focus-visible:ring-[#2698BA]"
          >
            {isKo ? '닫기' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
