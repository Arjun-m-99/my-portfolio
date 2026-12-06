import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Resume } from './resume';

describe('Resume', () => {
  let fixture: ComponentFixture<Resume>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Resume] }).compileComponents();
    fixture = TestBed.createComponent(Resume);
    await fixture.whenStable();
  });

  it('renders every company and hides empty education', () => {
    const el: HTMLElement = fixture.nativeElement;
    const companies = Array.from(el.querySelectorAll('.job h3')).map((h) => h.textContent?.trim());
    expect(companies).toEqual(['FS Technosol LLP', 'Rudrani Technologies', 'Nexgile Technologies']);
    expect(el.textContent).not.toContain('Education');
  });

  it('prints with a resume file name and restores the page title', () => {
    let titleDuringPrint = '';
    vi.spyOn(window, 'print').mockImplementation(() => (titleDuringPrint = document.title));
    document.title = 'Portfolio';

    fixture.componentInstance.download();

    expect(titleDuringPrint).toBe('Mallikarjuna_Resume');
    expect(document.title).toBe('Portfolio');
  });
});
