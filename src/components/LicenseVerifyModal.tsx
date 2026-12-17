import React, { useState } from 'react';
import { ShieldCheck, Upload, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { CareerTrack, DentistProfile } from '../types';

interface LicenseVerifyModalProps {
  isOpen: boolean;
  profile: DentistProfile;
  onClose: () => void;
  onSaveVerification: (updated: Partial<DentistProfile>) => void;
}

const CAREER_TRACKS: CareerTrack[] = ['개원의', '페이닥터', '전공의', '개원준비의'];

export const LicenseVerifyModal: React.FC<LicenseVerifyModalProps> = ({
  isOpen,
  profile,
  onClose,
  onSaveVerification,
}) => {
  const [licenseNumber, setLicenseNumber] = useState(profile.licenseNumber);
  const [careerTrack, setCareerTrack] = useState<CareerTrack>(profile.careerTrack);
  const [yearsOfExperience, setYearsOfExperience] = useState<number>(profile.yearsOfExperience);
  const [specialty, setSpecialty] = useState(profile.specialty);
  const [region, setRegion] = useState(profile.region);
  const [uploadedFileName, setUploadedFileName] = useState<string>('치과의사면허증_사본.pdf');
  const [errorMsg, setErrorMsg] = useState<string>('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = licenseNumber.trim();
    if (!/^\d{5,6}$/.test(cleaned)) {
      setErrorMsg('치과의사 면허번호는 숫자 5~6자리로 입력해 주세요.');
      return;
    }
    if (!uploadedFileName) {
      setErrorMsg('면허증 사본 또는 보건복지부 면허증명서 파일을 첨부해 주세요.');
      return;
    }
    setErrorMsg('');
    onSaveVerification({
      isVerified: true,
      licenseNumber: cleaned,
      careerTrack,
      yearsOfExperience,
      specialty: specialty.trim() || '일반치의학',
      region: region.trim() || '서울',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="verify-modal-title"
    >
      <div className="w-full max-w-lg bg-white border border-neutral-200 rounded-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#1D4ED8]" />
            <h2 id="verify-modal-title" className="text-base font-bold text-[#18181B]">
              치과의사 면허인증 및 프로필 설정
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1.5 text-neutral-500 hover:text-neutral-900 rounded cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="p-3.5 bg-[#F8F9FA] border border-neutral-200 rounded-md text-xs text-[#4B5563] leading-relaxed">
            치식창고는 보건복지부 치과의사 면허 확인 후 글 작성 및 직거래·입지 리포트 열람이 가능합니다. 작성 글과 댓글에는 실명 없이 <strong>직역과 임상 연차</strong>만 표시됩니다.
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="license-input" className="block text-xs font-semibold text-[#18181B] mb-1.5">
                치과의사 면허번호 (5~6자리)
              </label>
              <input
                id="license-input"
                type="text"
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                placeholder="31482"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label htmlFor="years-select" className="block text-xs font-semibold text-[#18181B] mb-1.5">
                임상 연차
              </label>
              <select
                id="years-select"
                value={yearsOfExperience}
                onChange={(e) => setYearsOfExperience(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md bg-white focus:outline-none focus:border-[#1D4ED8]"
              >
                {Array.from({ length: 20 }, (_, i) => i + 1).map((yr) => (
                  <option key={yr} value={yr}>
                    {yr === 20 ? '20년차 이상' : `${yr}년차`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#18181B] mb-1.5">직역 구분</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CAREER_TRACKS.map((track) => (
                <button
                  key={track}
                  type="button"
                  onClick={() => setCareerTrack(track)}
                  className={`py-2 px-3 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                    careerTrack === track
                      ? 'border-[#1D4ED8] bg-[#1D4ED8]/5 text-[#1D4ED8]'
                      : 'border-neutral-200 text-[#64748B] hover:border-neutral-300'
                  }`}
                >
                  {track}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="specialty-input" className="block text-xs font-semibold text-[#18181B] mb-1.5">
                주요 진료분야
              </label>
              <input
                id="specialty-input"
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="통합치의학·임플란트"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label htmlFor="region-input" className="block text-xs font-semibold text-[#18181B] mb-1.5">
                진료 지역 (익명 표기용)
              </label>
              <input
                id="region-input"
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="서울 송파구"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="license-file" className="block text-xs font-semibold text-[#18181B] mb-1.5">
              면허증 사본 / 면허증명서 첨부 (확인 후 즉시 파기)
            </label>
            <label
              htmlFor="license-file"
              className="flex items-center justify-between px-3.5 py-2.5 border border-dashed border-neutral-300 rounded-md bg-[#F8F9FA] cursor-pointer hover:border-neutral-400"
            >
              <span className="flex items-center gap-2 text-xs text-[#18181B] truncate">
                <Upload className="w-4 h-4 text-[#64748B] shrink-0" />
                {uploadedFileName || '파일 선택 (PDF, JPG, PNG)'}
              </span>
              <span className="text-xs font-semibold text-[#1D4ED8] shrink-0 ml-2">파일 변경</span>
              <input
                id="license-file"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setUploadedFileName(file.name);
                }}
              />
            </label>
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2 text-xs text-[#DC2626] font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="pt-2 border-t border-neutral-200 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onSaveVerification({ isVerified: !profile.isVerified });
                onClose();
              }}
              className="text-xs font-medium text-[#64748B] hover:text-[#18181B] underline cursor-pointer"
            >
              {profile.isVerified ? '로그아웃 (미인증 전환)' : '면허 인증 로그인'}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-[#64748B] border border-neutral-200 rounded-md hover:bg-neutral-50 cursor-pointer"
              >
                취소
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                인증 저장
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
