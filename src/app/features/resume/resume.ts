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
  readonly skillGroups = SKILL_GROUPS.map((g) => ({
    name: g.name,
    skills: g.skills.filter((s) => !RESUME.skillsExclude.includes(s)),
  }));
  readonly experienceYears = calculateExperienceYears();
  readonly linkedInLabel = this.shortUrl(PROFILE.linkedIn);
  readonly portfolioLabel = this.shortUrl(RESUME.portfolio);

  download() {
    // The browser uses the page title as the default PDF file name.
    const originalTitle = this.document.title;
    this.document.title = `${RESUME.fullName.replace(/\s+/g, '_')}_Resume`;
    window.print();
    this.document.title = originalTitle;
  }

  private shortUrl(url: string) {
    return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  }
}
