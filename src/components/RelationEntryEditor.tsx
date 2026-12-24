import { useEffect, useState, type FormEvent } from 'react';
import { Check, Compass } from 'lucide-react';
import {
  AFFINITY_LABELS,
  AFFINITY_LIST,
  BOND_LABELS,
  BOND_LIST,
  DEFAULT_RELATION_META,
  GENDER_LABELS,
  GENDER_LIST,
  SPECIES_LABELS,
  SPECIES_LIST,
  type RelationAffinity,
  type RelationBond,
  type RelationGender,
  type RelationMeta,
  type RelationSpecies,
} from '../lib/relationUtils';

interface RelationEntryEditorProps {
  mode: 'create' | 'edit';
  initialMeta: RelationMeta | null;
  initialName: string;
  availableWorlds: string[];
  saving: boolean;
  onCancel: () => void;
  onSave: (payload: { title: string; meta: RelationMeta }) => Promise<void>;
}

function isValidMonthDay(mmStr: string, ddStr: string): boolean {
  const mm = Number(mmStr);
  const dd = Number(ddStr);
  return mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31;
}

function formatBirthdateInput(raw: string, finalize = false): string {
  // 문자(예: '미상', '제국력 312년')가 섞여 있으면 자유 텍스트 유지
  if (/[^\d.\-/\s]/.test(raw)) {
    return raw;
  }

  // 사용자가 직접 1~3자리 연도 뒤에 구분자(., -, /)를 입력한 경우 (예: 973.0101 -> 973.01.01)
  const explicitShortYear = raw.match(/^(\d{1,3})[.\-/](.*)$/);
  if (explicitShortYear) {
    const year = explicitShortYear[1];
    const restDigits = explicitShortYear[2].replace(/\D/g, '').slice(0, 4);
    if (restDigits.length === 0) return `${year}.`;
    if (restDigits.length <= 2) return `${year}.${restDigits}`;
    return `${year}.${restDigits.slice(0, 2)}.${restDigits.slice(2)}`;
  }

  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 4) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 4)}.${digits.slice(4)}`;

  if (digits.length === 7) {
    const mm3 = digits.slice(3, 5);
    const dd3 = digits.slice(5, 7);
    const valid3 = isValidMonthDay(mm3, dd3);
    const mm4 = Number(digits.slice(4, 6));
    const isLikely4DigitYear = digits[0] === '1' || digits[0] === '2';

    // 입력 완료(blur/저장) 시 7자리이거나, 3자리 연도(예: 9730101)로 판별되면 YYY.MM.DD 적용
    if (valid3 && (finalize || !isLikely4DigitYear || mm4 < 1 || mm4 > 12)) {
      return `${digits.slice(0, 3)}.${mm3}.${dd3}`;
    }
    return `${digits.slice(0, 4)}.${digits.slice(4, 6)}.${digits.slice(6)}`;
  }

  return `${digits.slice(0, 4)}.${digits.slice(4, 6)}.${digits.slice(6)}`;
}

export function RelationEntryEditor({
  mode,
  initialMeta,
  initialName,
  availableWorlds,
  saving,
  onCancel,
  onSave,
}: RelationEntryEditorProps) {
  const base = initialMeta ?? DEFAULT_RELATION_META;

  const [name, setName] = useState(mode === 'edit' ? initialName : '');
  const [worlds, setWorlds] = useState<string[]>(base.worlds);
  const [affinity, setAffinity] = useState<RelationAffinity>(base.affinity);
  const [bond, setBond] = useState<RelationBond>(base.bond);
  const [species, setSpecies] = useState<RelationSpecies>(base.species);
  const [gender, setGender] = useState<RelationGender | ''>(base.gender);
  const [surname, setSurname] = useState(base.surname);
  const [honorific, setHonorific] = useState(base.honorific);
  const [birthdate, setBirthdate] = useState(base.birthdate);
  const [wand, setWand] = useState(base.wand);
  const [flowerAndGem, setFlowerAndGem] = useState(base.flowerAndGem);
  const [animagus, setAnimagus] = useState(base.animagus);
  const [personality, setPersonality] = useState(base.personality);
  const [occupation, setOccupation] = useState(base.occupation);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    const next = initialMeta ?? DEFAULT_RELATION_META;
    setName(mode === 'edit' ? initialName : '');
    setWorlds(next.worlds);
    setAffinity(next.affinity);
    setBond(next.bond);
    setSpecies(next.species);
    setGender(next.gender);
    setSurname(next.surname);
    setHonorific(next.honorific);
    setBirthdate(next.birthdate);
    setWand(next.wand);
    setFlowerAndGem(next.flowerAndGem);
    setAnimagus(next.animagus);
    setPersonality(next.personality);
    setOccupation(next.occupation);
    setLocalError(null);
  }, [mode, initialMeta, initialName]);

  // 기존에 선택된 세계관 중 삭제된 것이 있더라도 칩으로 유지 표시
  const worldOptions = Array.from(new Set([...availableWorlds, ...worlds]));

  const toggleWorld = (worldName: string) => {
    setWorlds((prev) =>
      prev.includes(worldName) ? prev.filter((w) => w !== worldName) : [...prev, worldName]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setLocalError('이름을 입력해 주세요.');
      return;
    }

    await onSave({
      title: name.trim(),
      meta: {
        worlds,
        affinity,
        bond,
        species,
        gender,
        surname: surname.trim(),
        honorific: honorific.trim(),
        birthdate: formatBirthdateInput(birthdate.trim(), true),
        wand: wand.trim(),
        flowerAndGem: flowerAndGem.trim(),
        animagus: animagus.trim(),
        personality: personality.trim(),
        occupation: occupation.trim(),
      },
    });
  };

  return (
    <form className="entry-editor" onSubmit={handleSubmit}>
      <div className="entry-editor-head">
        <h2>{mode === 'create' ? '새 관계 추가' : '관계 편집'}</h2>
        <div className="entry-editor-actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onCancel}
            disabled={saving}
          >
            취소
          </button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
            {saving ? '저장 중...' : mode === 'create' ? '추가하기' : '저장하기'}
          </button>
        </div>
      </div>

      {/* 컴팩트 분류 선택 패널: 세계관 / 구분·관계 / 성별·호감도 */}
      <div className="relation-selector-panel">
        <div className="relation-selector-block">
          <div className="relation-selector-head">
            <span className="relation-selector-label">세계관</span>
            <span className="relation-selector-hint">중복 선택</span>
          </div>
          {worldOptions.length === 0 ? (
            <div className="world-empty-note is-compact">
              <Compass size={13} />
              <span>
                <strong>세계관</strong> 공간에 항목을 추가하면 여기에 표시됩니다.
              </span>
            </div>
          ) : (
            <div className="world-multi-grid is-compact" role="group" aria-label="세계관 선택">
              {worldOptions.map((worldName) => {
                const selected = worlds.includes(worldName);
                return (
                  <button
                    key={worldName}
                    type="button"
                    aria-pressed={selected}
                    className={`world-select-chip is-compact ${selected ? 'is-selected' : ''}`}
                    onClick={() => toggleWorld(worldName)}
                    disabled={saving}
                  >
                    {selected && <Check size={11} strokeWidth={2.8} />}
                    <span>{worldName}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="relation-selector-grid">
          {/* 구분: 사람 / 동물 / 식물 / 인외 */}
          <div className="relation-selector-cell">
            <span className="relation-selector-label">구분</span>
            <div className="relation-seg-row is-four" role="radiogroup" aria-label="구분 선택">
              {SPECIES_LIST.map((item) => {
                const active = species === item;
                return (
                  <button
                    key={item}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`relation-seg-btn ${active ? 'is-active' : ''}`}
                    onClick={() => setSpecies(item)}
                    disabled={saving}
                  >
                    {SPECIES_LABELS[item]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 관계: 지인 / 가족 / 친구 / 파트너 */}
          <div className="relation-selector-cell">
            <span className="relation-selector-label">관계</span>
            <div className="relation-seg-row is-four" role="radiogroup" aria-label="관계 선택">
              {BOND_LIST.map((item) => {
                const active = bond === item;
                return (
                  <button
                    key={item}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`relation-seg-btn ${active ? 'is-active' : ''}`}
                    onClick={() => setBond(item)}
                    disabled={saving}
                  >
                    {BOND_LABELS[item]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 성별: 남 / 여 / 중성 / 무성 */}
          <div className="relation-selector-cell">
            <span className="relation-selector-label">성별</span>
            <div className="relation-seg-row is-four" role="radiogroup" aria-label="성별 선택">
              {GENDER_LIST.map((item) => {
                const active = gender === item;
                return (
                  <button
                    key={item}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`relation-seg-btn ${active ? 'is-active' : ''}`}
                    onClick={() => setGender(active ? '' : item)}
                    disabled={saving}
                  >
                    {GENDER_LABELS[item]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 호감도: 적 / 불신 / 중립 / 신뢰 / 아군 */}
          <div className="relation-selector-cell">
            <span className="relation-selector-label">호감도</span>
            <div className="relation-seg-row is-five" role="radiogroup" aria-label="호감도 선택">
              {AFFINITY_LIST.map((item) => {
                const active = affinity === item;
                return (
                  <button
                    key={item}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`relation-seg-btn affinity-${item} ${active ? 'is-active' : ''}`}
                    onClick={() => setAffinity(item)}
                    disabled={saving}
                  >
                    {AFFINITY_LABELS[item]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 기본 정보 2열 그리드 */}
      <div className="color-fields-grid">
        <div className="field">
          <label htmlFor="rel-name">
            이름 <span className="req">*</span>
          </label>
          <input
            id="rel-name"
            type="text"
            placeholder="예: 해리"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setLocalError(null);
            }}
            autoFocus
            disabled={saving}
          />
        </div>

        <div className="field">
          <label htmlFor="rel-surname">성</label>
          <input
            id="rel-surname"
            type="text"
            placeholder="예: 포터, 위즐리, 김"
            value={surname}
            onChange={(e) => setSurname(e.target.value)}
            disabled={saving}
          />
        </div>

        <div className="field">
          <label htmlFor="rel-honorific">호칭</label>
          <input
            id="rel-honorific"
            type="text"
            placeholder="예: 교수님, 형, 선배"
            value={honorific}
            onChange={(e) => setHonorific(e.target.value)}
            disabled={saving}
          />
        </div>

        <div className="field">
          <label htmlFor="rel-birthdate">생년월일</label>
          <input
            id="rel-birthdate"
            type="text"
            placeholder="예: 20261224 또는 9730101"
            value={birthdate}
            onChange={(e) => setBirthdate(formatBirthdateInput(e.target.value, false))}
            onBlur={() => setBirthdate((prev) => formatBirthdateInput(prev, true))}
            disabled={saving}
          />
        </div>

        <div className="field">
          <label htmlFor="rel-occupation">직업</label>
          <input
            id="rel-occupation"
            type="text"
            placeholder="예: 오러, 마법약 교수, 학생"
            value={occupation}
            onChange={(e) => setOccupation(e.target.value)}
            disabled={saving}
          />
        </div>

        <div className="field">
          <label htmlFor="rel-wand">지팡이</label>
          <input
            id="rel-wand"
            type="text"
            placeholder="예: 호랑가시나무, 불사조 깃털, 11인치"
            value={wand}
            onChange={(e) => setWand(e.target.value)}
            disabled={saving}
          />
        </div>

        <div className="field">
          <label htmlFor="rel-flower-gem">꽃과 보석</label>
          <input
            id="rel-flower-gem"
            type="text"
            placeholder="예: 백합 · 에메랄드"
            value={flowerAndGem}
            onChange={(e) => setFlowerAndGem(e.target.value)}
            disabled={saving}
          />
        </div>

        <div className="field">
          <label htmlFor="rel-animagus">애니마구스</label>
          <input
            id="rel-animagus"
            type="text"
            placeholder="예: 검은 개, 수사슴, 없음"
            value={animagus}
            onChange={(e) => setAnimagus(e.target.value)}
            disabled={saving}
          />
        </div>
      </div>

      {/* 성격 */}
      <div className="field">
        <label htmlFor="rel-personality">성격</label>
        <textarea
          id="rel-personality"
          rows={4}
          placeholder="인물의 성격, 말투, 특징 등을 자유롭게 적어 주세요."
          value={personality}
          onChange={(e) => setPersonality(e.target.value)}
          disabled={saving}
        />
      </div>

      {localError && (
        <div className="alert alert-error" role="alert">
          <span>{localError}</span>
        </div>
      )}

      <div className="entry-editor-footer">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={saving}>
          취소
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? '저장 중...' : mode === 'create' ? '관계 추가하기' : '변경사항 저장'}
        </button>
      </div>
    </form>
  );
}
