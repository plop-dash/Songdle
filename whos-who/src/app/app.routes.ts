import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Artists } from './artists/artists';
import { Random } from './random/random';
import { Decade } from './decade/decade';
import { Settings } from './settings/settings';
import { HighScore } from './high-score/high-score';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'random', component: Random },
  { path: 'decade', component: Decade },
  { path: 'artists', component: Artists },
  { path: 'high-score', component: HighScore },
  { path: 'settings', component: Settings },
  { path: '**', redirectTo: '' }, // Wildcard route for a 404 page (optional)
];
