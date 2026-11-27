import React from 'react';

interface AcademicRichTextProps {
  text: string;
  className?: string;
}

/**
 * *단어* 형태로 감싼 생물 학명 및 저널명을 시맨틱 <em> 태그(이탤릭체)로 변환하여 렌더링합니다.
 */
export const AcademicRichText: React.FC<AcademicRichTextProps> = ({ text, className }) => {
  const parts = text.split(/(\*[^*]+\*)/g);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
          return (
            <em key={idx} className="italic">
              {part.slice(1, -1)}
            </em>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
};

interface AuthorListProps {
  authors: string;
  highlightName?: string;
}

/**
 * 저자 목록에서 본인 영문명(Jinyong Kim)을 자동으로 볼드(<strong>) + 밑줄(underline) 강조합니다.
 */
export const AuthorList: React.FC<AuthorListProps> = ({
  authors,
  highlightName = 'Jinyong Kim',
}) => {
  const authorArray = authors.split(',').map((a) => a.trim()).filter(Boolean);

  return (
    <span>
      {authorArray.map((author, idx) => {
        const isSelf = author.toLowerCase() === highlightName.toLowerCase();
        return (
          <React.Fragment key={`${author}-${idx}`}>
            {idx > 0 && ', '}
            {isSelf ? (
              <strong className="font-semibold text-[#111827] dark:text-[#E5E7EB] underline decoration-[#B509AC] dark:decoration-[#2698BA] underline-offset-4">
                {author}
              </strong>
            ) : (
              <span>{author}</span>
            )}
          </React.Fragment>
        );
      })}
    </span>
  );
};
