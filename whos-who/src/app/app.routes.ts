import { Routes } from '@angular/router';
import { Home } from './home/home';

export const routes: Routes = [
    { path: "", component: Home},
    { path: "high-score", component: Home }, // TODO: replace with actual HighScore component
    { path: "settings", component: Home}, // TODO: replace with actual Settings component
    { path: "game", component: Home}, // TODO: replace with actual Game component
    { path: '**', redirectTo: ''} // Wildcard route for a 404 page (optional)
];
