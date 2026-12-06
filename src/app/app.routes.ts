import { Routes } from '@angular/router';
import { Wildcard } from './features/wildcard/wildcard';
import { Home } from './features/home/home';
import { MiniProjects } from './features/mini-projects/mini-projects';
import { AddContent } from './features/add-content/add-content';
import { Thoughts } from './features/thoughts/thoughts';
import { Destruction } from './features/destruction/destruction';
import { Resume } from './features/resume/resume';

export const routes: Routes = [
    { path: '', component: Home },       
    { path: 'contact', component: Wildcard },
    { path: 'resume', component: Resume },
    { path: 'mini-projects', component: MiniProjects},
    { path: 'add', component: AddContent },
    { path: 'thoughts', component: Thoughts },
    { path: 'custom-page', redirectTo: 'thoughts' },
    { path: 'destruct', component: Destruction},
    { path: '**', redirectTo: '' }
];
