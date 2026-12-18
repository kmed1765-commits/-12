import React from 'react';
import { Award, ShieldCheck, UserCheck } from 'lucide-react';
import { CareerTrack, DoctorQualification } from '../types';

interface VerifiedDentistBadgeProps {
  isVerified?: boolean;
  compact?: boolean;
  label?: string;
  qualification?: DoctorQualification;
  specialistBoard?: string;
  careerTrack?: CareerTrack;
}

export const VerifiedDentistBadge: React.FC<VerifiedDentistBadgeProps> = ({
  isVerified = true,
  compact = true,
  label,
  qualification = '일반치과의사',
  specialistBoard,
}) => {
  if (!isVerified) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6B7280]">
        <ShieldCheck className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
        <span>프로필 미등록</span>
      </span>
    );
  }

  const isSpecialist = qualification === '전문의';
  const badgeText =
    label ??
    (isSpecialist
      ? specialistBoard
        ? `${specialistBoard} 전문의`
        : '치과 전문의'
      : '일반치과의사');

  if (!compact) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 px-2.5 py-1 rounded-lg ${
          isSpecialist
            ? 'text-[#1D4ED8] bg-[#EFF6FF]'
            : 'text-[#334155] bg-[#F1F5F9]'
        }`}
      >
        {isSpecialist ? (
          <Award className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
        ) : (
          <UserCheck className="w-3.5 h-3.5 text-[#475569] shrink-0" />
        )}
        <span>{badgeText}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap shrink-0 ${
        isSpecialist ? 'text-[#2563EB]' : 'text-[#475569]'
      }`}
    >
      {isSpecialist ? (
        <Award className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
      ) : (
        <UserCheck className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
      )}
      <span>{badgeText}</span>
    </span>
  );
};
