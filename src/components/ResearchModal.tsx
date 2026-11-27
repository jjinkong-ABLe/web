import React, { useEffect, useRef } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { ResearchProject } from '../data';
import { AcademicRichText } from './AcademicText';

interface ResearchModalProps {
  project: ResearchProject | null;
  onClose: () => void;
}

export const ResearchModal: React.FC<ResearchModalProps> = ({ project, onClose }) => {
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

  const hasLinks = Boolean(project.links && project.links.length > 0);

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
              {project.status}
            </span>
            <h3
              id="research-modal-title"
              className="text-lg sm:text-xl font-semibold text-[#111827] dark:text-[#E5E7EB] leading-snug"
            >
              <AcademicRichText text={project.title} />
            </h3>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="팝업 닫기"
            className="inline-flex items-center justify-center w-8 h-8 rounded-sm text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#B509AC] dark:hover:text-[#2698BA] transition-colors duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B509AC] dark:focus-visible:ring-[#2698BA]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Structured Details (본인 기여도 항목 제외) */}
        <dl className="mt-5 space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-4">
            <dt className="font-medium text-[#B509AC] dark:text-[#2698BA]">연구 목적</dt>
            <dd className="sm:col-span-3 text-[#111827] dark:text-[#E5E7EB] leading-relaxed">
              <AcademicRichText text={project.objective} />
            </dd>
          </div>

          <div className="pt-3.5 border-t border-[#E5E7EB] dark:border-[#2E2E30] grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-4">
            <dt className="font-medium text-[#B509AC] dark:text-[#2698BA]">연구 대상</dt>
            <dd className="sm:col-span-3 text-[#111827] dark:text-[#E5E7EB] leading-relaxed">
              <AcademicRichText text={project.target} />
            </dd>
          </div>

          <div className="pt-3.5 border-t border-[#E5E7EB] dark:border-[#2E2E30] grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-4">
            <dt className="font-medium text-[#B509AC] dark:text-[#2698BA]">주요 분석 방법</dt>
            <dd className="sm:col-span-3 text-[#111827] dark:text-[#E5E7EB] leading-relaxed">
              <AcademicRichText text={project.methods} />
            </dd>
          </div>

          <div className="pt-3.5 border-t border-[#E5E7EB] dark:border-[#2E2E30] grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-4">
            <dt className="font-medium text-[#B509AC] dark:text-[#2698BA]">진행 상태</dt>
            <dd className="sm:col-span-3 text-[#111827] dark:text-[#E5E7EB]">{project.status}</dd>
          </div>

          <div className="pt-3.5 border-t border-[#E5E7EB] dark:border-[#2E2E30] grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-4">
            <dt className="font-medium text-[#B509AC] dark:text-[#2698BA]">핵심 키워드</dt>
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
              <dt className="font-medium text-[#B509AC] dark:text-[#2698BA]">관련 링크</dt>
              <dd className="sm:col-span-3 flex flex-wrap gap-2">
                {project.links!.map((link, idx) => (
                  <a
                    key={idx}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium text-[#111827] dark:text-[#E5E7EB] border border-[#E5E7EB] dark:border-[#343438] hover:bg-[#B509AC] hover:border-[#B509AC] hover:text-white dark:hover:bg-[#2698BA] dark:hover:border-[#2698BA] dark:hover:text-white rounded-sm transition-colors duration-150"
                  >
                    <span>{link.label}</span>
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
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
