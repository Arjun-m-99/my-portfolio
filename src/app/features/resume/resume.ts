import { Component, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { PROFILE, RESUME, SKILL_GROUPS, calculateExperienceYears } from '../../core/data/profile';

@Component({
  selector: 'app-resume',
  imports: [MatIconModule],
  templateUrl: './resume.html',
  styleUrl: './resume.scss',
})
export class Resume {
  private readonly document = inject(DOCUMENT);

  readonly profile = PROFILE;
  readonly resume = RESUME;
  readonly skillGroups = SKILL_GROUPS;
  readonly experienceYears = calculateExperienceYears();
  readonly linkedInLabel = PROFILE.linkedIn.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

  download() {
    // The browser uses the page title as the default PDF file name.
    const originalTitle = this.document.title;
    this.document.title = `${PROFILE.name.replace(/\s+/g, '_')}_Resume`;
    window.print();
    this.document.title = originalTitle;
  }
}
