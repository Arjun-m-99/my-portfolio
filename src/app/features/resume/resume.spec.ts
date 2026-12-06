import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Resume } from './resume';
import { calculateExperienceYears } from '../../core/data/profile';

describe('Resume', () => {
  let fixture: ComponentFixture<Resume>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Resume] }).compileComponents();
    fixture = TestBed.createComponent(Resume);
    await fixture.whenStable();
  });

  it('renders every company with its dates and the education section', () => {
    const el: HTMLElement = fixture.nativeElement;
    const companies = Array.from(el.querySelectorAll('.job h3')).map((h) => h.textContent?.trim());
    expect(companies).toEqual(['FS Technosol LLP', 'Rudrani Technologies', 'Nexgile Technologies']);
    expect(el.querySelector('.job .period')?.textContent).toContain('Jul 2023');
    expect(el.textContent).toContain('Education');
    expect(el.textContent).not.toContain('Prompt Engineering');
  });

  it('sums experience from job dates and rounds down', () => {
    // Nexgile 16 + Rudrani 4 + FS Technosol (Jul 2023 - Sep 2027) 51 = 71 months
    expect(calculateExperienceYears(new Date(2027, 8, 15))).toBe(5);
    // One more month reaches 72 months
    expect(calculateExperienceYears(new Date(2027, 9, 15))).toBe(6);
  });

  it('prints with a resume file name and restores the page title', () => {
    let titleDuringPrint = '';
    vi.spyOn(window, 'print').mockImplementation(() => (titleDuringPrint = document.title));
    document.title = 'Portfolio';

    fixture.componentInstance.download();

    expect(titleDuringPrint).toBe('Mallikarjuna_Rao_Akunuri_Resume');
    expect(document.title).toBe('Portfolio');
  });
});
