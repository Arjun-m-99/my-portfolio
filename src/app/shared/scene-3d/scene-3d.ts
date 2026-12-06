import { Component, ElementRef, OnDestroy, afterNextRender, viewChild } from '@angular/core';
import type { BackdropHandle } from './scenes';

const themeOf = () =>
  [...document.body.classList].find((c) => c.startsWith('theme-') && c !== 'theme-choice')?.slice(6) ?? '';

/** Theme-aware 3D background; three.js is lazy-loaded after first render. */
@Component({
  selector: 'app-scene-3d',
  standalone: true,
  template: '<canvas #canvas></canvas>',
  styles: `
    :host { position: absolute; inset: 0; }
    canvas { width: 100%; height: 100%; display: block; opacity: 0; transition: opacity 0.8s ease; }
  `,
})
export class Scene3d implements OnDestroy {
  private canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private handle?: BackdropHandle;
  private observer?: MutationObserver;
  private destroyed = false;

  constructor() {
    afterNextRender(() => {
      const probe = document.createElement('canvas');
      if (!probe.getContext('webgl2') && !probe.getContext('webgl')) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      import('./scenes').then(({ createBackdrop }) => {
        if (this.destroyed) return;
        this.handle = createBackdrop(this.canvas().nativeElement, reduced);
        this.handle.setTheme(themeOf());
        document.body.classList.add('has-3d');
        this.observer = new MutationObserver(() => this.handle?.setTheme(themeOf()));
        this.observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
      });
    });
  }

  ngOnDestroy() {
    this.destroyed = true;
    this.observer?.disconnect();
    this.handle?.destroy();
  }
}
