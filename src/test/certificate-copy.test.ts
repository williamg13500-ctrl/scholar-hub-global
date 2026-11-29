import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const rootRead = (rel: string) => readFileSync(resolve(__dirname, "../..", rel), "utf8");

// Owner direction (2026-11-29): the blunt "not a degree-awarding or government-accredited
// university" disclaimer is removed from student-facing copy. Credential meaning stays
// accurate: certificates record completed learning and assessments, and nothing may claim
// accreditation or degrees either way.
const STUDENT_FACING = [
  "src/components/Footer.tsx",
  "src/pages/AdmissionsPage.tsx",
  "src/components/home/UniversityEssentials.tsx",
  "src/pages/AcademicRecordPage.tsx",
  "src/components/home/HomeSections.tsx",
  "src/pages/CredentialsPage.tsx",
];

const BANNED = [
  /not a degree-awarding/i,
  /government-accredited/i,
  /accredited degree-awarding body/i,
  /does not award accredited degrees/i,
  /not accredited qualifications/i,
  /university charter status/i,
  /accredited degrees or professional licenses/i,
];

describe("certificate copy on student-facing pages", () => {
  for (const file of STUDENT_FACING) {
    it(`keeps the accreditation disclaimer out of ${file}`, () => {
      const source = rootRead(file);
      for (const pattern of BANNED) {
        expect(source, `${file} still matches ${pattern}`).not.toMatch(pattern);
      }
    });

    it(`still states what a certificate records in ${file}`, () => {
      expect(rootRead(file)).toMatch(/completion/i);
    });
  }

  it("never implies accreditation or degrees anywhere in student-facing copy", () => {
    for (const file of STUDENT_FACING) {
      expect(rootRead(file), file).not.toMatch(/\baccredit(ed|ation)\b/i);
      expect(rootRead(file), file).not.toMatch(/\bdegree\b/i);
    }
  });
});
