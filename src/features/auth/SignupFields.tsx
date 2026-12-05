import { COURSES, YEARS, firstSectionOfYear, getSectionsForYear } from '../../constants';
import { inputCls, labelCls } from '../../components/ui/inputStyles';
import type { Role } from '../../types';
import { cleanStudentNumber } from '../../utils/validation';

export interface SignupValues {
  lastName: string;
  firstName: string;
  middleInitial: string;
  schoolId: string;
  course: string;
  year: number;
  section: string;
}

interface SignupFieldsProps {
  role: Role;
  values: SignupValues;
  onChange: (next: SignupValues) => void;
}

export default function SignupFields({ role, values, onChange }: SignupFieldsProps) {
  const isStudent = role === 'student';
  const set = <K extends keyof SignupValues>(key: K, val: SignupValues[K]) => onChange({ ...values, [key]: val });

  return (
    <>
      <div>
        <label className={labelCls}>Last Name</label>
        <input required className={inputCls} value={values.lastName} onChange={(e) => set('lastName', e.target.value)} />
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div className="col-span-2">
          <label className={labelCls}>First Name</label>
          <input required className={inputCls} value={values.firstName} onChange={(e) => set('firstName', e.target.value)} />
        </div>
        <div>
          <label className={labelCls}>M.I.</label>
          <input maxLength={2} className={inputCls} value={values.middleInitial} onChange={(e) => set('middleInitial', e.target.value.toUpperCase())} />
        </div>
      </div>

      <div>
        <label className={labelCls}>{isStudent ? 'Student Number (9 digits)' : 'Faculty ID (from the Admin)'}</label>
        <input
          required
          inputMode={isStudent ? 'numeric' : 'text'}
          maxLength={isStudent ? 9 : 30}
          placeholder={isStudent ? '202412345' : ''}
          className={`${inputCls} font-mono`}
          value={values.schoolId}
          onChange={(e) => set('schoolId', isStudent ? cleanStudentNumber(e.target.value) : e.target.value)}
        />
      </div>

      {isStudent && (
        <>
          <div>
            <label className={labelCls}>Course</label>
            <select className={inputCls} value={values.course} onChange={(e) => set('course', e.target.value)}>
              {COURSES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className={labelCls}>Year Level</label>
              <select
                className={inputCls}
                value={values.year}
                onChange={(e) => {
                  const yr = Number(e.target.value);
                  onChange({ ...values, year: yr, section: firstSectionOfYear(yr) });
                }}
              >
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    Year {y}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Section</label>
              <select className={inputCls} value={values.section} onChange={(e) => set('section', e.target.value)}>
                {getSectionsForYear(values.year).map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        </>
      )}
    </>
  );
}
