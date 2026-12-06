import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ThoughtsService } from '../../core/services/thoughts';

@Component({
  selector: 'app-add-content',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-content.html',
  styleUrl: './add-content.scss',
})
export class AddContent {
  newText = '';
  isSaving = false;
  private thoughtsService = inject(ThoughtsService);
  private router = inject(Router);

  save() {
    if (this.newText.trim()) {
      this.isSaving = true;
      this.thoughtsService.saveContent(this.newText)
        .then(() => {
          this.isSaving = false;
          this.router.navigate(['/thoughts']);
        })
        .catch((err) => {
          console.error('Save failed', err);
          this.isSaving = false;
        });
    }
  
  }
}
