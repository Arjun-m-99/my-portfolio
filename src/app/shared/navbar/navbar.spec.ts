import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Navbar } from './navbar';

describe('Navbar', () => {
  let component: Navbar;
  let fixture: ComponentFixture<Navbar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Navbar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('defaults to Batman, ignoring themes auto-saved under the old key', () => {
    localStorage.clear();
    localStorage.setItem('user-theme', 'developer');
    component.ngOnInit();
    expect(component.currentThemeId()).toBe('batman');
    expect(document.body.classList).toContain('theme-batman');
    expect(localStorage.getItem('theme-choice')).toBeNull();
  });

  it('remembers a theme the visitor picks', () => {
    localStorage.clear();
    component.setTheme('ironman');
    component.ngOnInit();
    expect(component.currentThemeId()).toBe('ironman');
    expect(document.body.classList).not.toContain('theme-batman');
  });
});
