import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ThoughtsService } from '../../core/services/thoughts';

@Component({
  selector: 'app-thoughts',
  imports: [CommonModule, DatePipe, MatIconModule],
  templateUrl: './thoughts.html',
  styleUrl: './thoughts.scss',
})
export class Thoughts implements OnInit {
  private thoughtsService = inject(ThoughtsService);
  private cdr = inject(ChangeDetectorRef);
  pageContent: any[] = [];
  isLoading = true;
  errorMessage = '';

  async ngOnInit() {
    try {
      this.pageContent = await this.thoughtsService.getContent();
    } catch (err) {
      console.error('Failed to load content', err);
      this.errorMessage = 'Failed to load content from Google Sheets.';
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges(); // Force Angular to redraw the screen immediately!
    }
  }
}
