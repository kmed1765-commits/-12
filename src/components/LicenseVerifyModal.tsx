import React, { useEffect, useState } from 'react';
import { Award, Upload, X, AlertCircle, CheckCircle2, UserCheck } from 'lucide-react';
import { CareerTrack, DentistProfile, DoctorQualification } from '../types';

interface LicenseVerifyModalProps {
  isOpen: boolean;
  profile: DentistProfile;
  onClose: () => void;
  onSaveVerification: (updated: Partial<DentistProfile>) => void;
}

const CAREER_TRACKS: CareerTrack[] = ['개원의', '페이닥터', '전공의', '개원준비의'];

const SPECIALIST_BOARDS = [
  '통합치의학과',
  '구강악안면외과',
  '치과보철과',
  '치과교정과',
  '치주과',
  '치과보존과',
  '소아치과',
  '구강내과',
  '영상치의학과',
  '예방치과',
  '구강병리과',
];

export const LicenseVerifyModal: React.FC<LicenseVerifyModalProps> = ({
  isOpen,
  profile,
  onClose,
  onSaveVerification,
}) => {
  const [licenseNumber, setLicenseNumber] = useState(profile.licenseNumber);
  const [qualification, setQualification] = useState<DoctorQualification>(
    profile.qualification ?? '일반치과의사'
  );
  const [specialistBoard, setSpecialistBoard] = useState(
    profile.specialistBoard ?? '통합치의학과'
  );
  const [careerTrack, setCareerTrack] = useState<CareerTrack>(profile.careerTrack);
  const [yearsOfExperience, setYearsOfExperience] = useState<number>(profile.yearsOfExperience);
  const [specialty, setSpecialty] = useState(profile.specialty);
  const [region, setRegion] = useState(profile.region);
  const [uploadedFileName, setUploadedFileName] = useState<string>('치과의사_확인서류.pdf');
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    setLicenseNumber(profile.licenseNumber);
    setQualification(profile.qualification ?? '일반치과의사');
    setSpecialistBoard(profile.specialistBoard ?? '통합치의학과');
    setCareerTrack(profile.careerTrack);
    setYearsOfExperience(profile.yearsOfExperience);
    setSpecialty(profile.specialty);
    setRegion(profile.region);
  }, [isOpen, profile]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = licenseNumber.trim();
    if (!/^\d{5,6}$/.test(cleaned)) {
      setErrorMsg('치과의사 면허번호는 숫자 5~6자리로 입력해 주세요.');
      return;
    }
    if (!uploadedFileName) {
      setErrorMsg('치과의사 확인 서류(면허 사본 또는 전문의 자격증)를 첨부해 주세요.');
      return;
    }
    setErrorMsg('');
    onSaveVerification({
      isVerified: true,
      licenseNumber: cleaned,
      qualification,
      specialistBoard: qualification === '전문의' ? specialistBoard : undefined,
      careerTrack,
      yearsOfExperience,
      specialty: specialty.trim() || '일반진료',
      region: region.trim() || '서울',
    });
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4 animate-backdrop-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="verify-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[92vh] flex flex-col bg-white border border-neutral-200 rounded-2xl shadow-xl overflow-hidden animate-modal-pop"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100 shrink-0">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#2563EB]" />
            <h2 id="verify-modal-title" className="text-base font-bold text-[#111827]">
              원장님 프로필 · 전문의 구분 설정
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          <div className="p-3.5 bg-[#F8FAFC] border border-neutral-200/80 rounded-xl text-xs text-[#4B5563] leading-relaxed">
            닉네임 옆에 <strong>전문의(세부 분과)</strong> 또는 <strong>일반치과의사</strong> 구분과 연차·직역만 익명 표기됩니다. 회원 간 개인 연락처·쪽지 기능은 제공되지 않습니다.
          </div>

          {/* Qualification Toggle: 전문의 vs 일반치과의사 */}
          <div className="space-y-2.5">
            <span className="block text-xs font-semibold text-[#111827]">치과의사 자격 구분</span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setQualification('전문의')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  qualification === '전문의'
                    ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'border-neutral-200 bg-white text-[#475569] hover:border-neutral-300'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <Award className="w-4 h-4 shrink-0" />
                  <span>치과 전문의</span>
                </div>
                <p className="text-[11px] opacity-80 mt-0.5">전문의 자격 취득 (11개 전문과목)</p>
              </button>

              <button
                type="button"
                onClick={() => setQualification('일반치과의사')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  qualification === '일반치과의사'
                    ? 'border-[#0F172A] bg-[#F8FAFC] text-[#0F172A]'
                    : 'border-neutral-200 bg-white text-[#475569] hover:border-neutral-300'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <UserCheck className="w-4 h-4 shrink-0" />
                  <span>일반치과의사</span>
                </div>
                <p className="text-[11px] opacity-80 mt-0.5">일반의 · GP 통합진료</p>
              </button>
            </div>

            {qualification === '전문의' && (
              <div>
                <label htmlFor="specialist-board-select" className="block text-xs font-semibold text-[#111827] mb-1.5">
                  전문의 세부 과목
                </label>
                <select
                  id="specialist-board-select"
                  value={specialistBoard}
                  onChange={(e) => setSpecialistBoard(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg bg-white focus:outline-none focus:border-[#2563EB]"
                >
                  {SPECIALIST_BOARDS.map((board) => (
                    <option key={board} value={board}>
                      {board}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="license-input" className="block text-xs font-semibold text-[#111827] mb-1.5">
                치과의사 면허번호 (5~6자리)
              </label>
              <input
                id="license-input"
                type="text"
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                placeholder="31482"
                className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg tabular-nums focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label htmlFor="years-select" className="block text-xs font-semibold text-[#111827] mb-1.5">
                임상 연차
              </label>
              <select
                id="years-select"
                value={yearsOfExperience}
                onChange={(e) => setYearsOfExperience(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg bg-white focus:outline-none focus:border-[#2563EB]"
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
            <span className="block text-xs font-semibold text-[#111827] mb-1.5">직역 구분</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CAREER_TRACKS.map((track) => (
                <button
                  key={track}
                  type="button"
                  onClick={() => setCareerTrack(track)}
                  className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-all cursor-pointer whitespace-nowrap ${
                    careerTrack === track
                      ? 'border-[#2563EB] bg-[#2563EB]/8 text-[#2563EB]'
                      : 'border-neutral-200 text-[#6B7280] hover:border-neutral-300'
                  }`}
                >
                  {track === '페이닥터' ? '봉직의' : track}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="specialty-input" className="block text-xs font-semibold text-[#111827] mb-1.5">
                주력 진료 분야
              </label>
              <input
                id="specialty-input"
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="임플란트·심미보철"
                className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label htmlFor="region-input" className="block text-xs font-semibold text-[#111827] mb-1.5">
                진료 지역 (익명 표기용)
              </label>
              <input
                id="region-input"
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="서울 송파구"
                className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="license-file" className="block text-xs font-semibold text-[#111827] mb-1.5">
              면허증 / 전문의 자격 확인 서류 (확인 후 비공개 보관)
            </label>
            <label
              htmlFor="license-file"
              className="flex items-center justify-between px-3.5 py-2.5 border border-dashed border-neutral-300 rounded-lg bg-[#F9FAFB] cursor-pointer hover:border-neutral-400 transition-colors"
            >
              <span className="flex items-center gap-2 text-xs text-[#111827] truncate">
                <Upload className="w-4 h-4 text-[#6B7280] shrink-0" />
                {uploadedFileName || '파일 선택 (PDF, JPG, PNG)'}
              </span>
              <span className="text-xs font-semibold text-[#2563EB] shrink-0 ml-2">파일 변경</span>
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

          <div className="pt-2 border-t border-neutral-100 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onSaveVerification({ isVerified: !profile.isVerified });
                onClose();
              }}
              className="text-xs font-medium text-[#6B7280] hover:text-[#111827] underline cursor-pointer"
            >
              {profile.isVerified ? '방문자 모드 전환' : '의사 프로필 활성화'}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-[#4B5563] border border-neutral-200 rounded-lg hover:bg-neutral-50 cursor-pointer"
              >
                취소
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors active:scale-[0.98] cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                프로필 저장
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
