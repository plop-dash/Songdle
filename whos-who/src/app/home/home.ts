import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
  constructor(private router: Router) {}

  navigateToRandom() {
    this.router.navigate(['/random']);
  }

  navigateToDecade() {
    this.router.navigate(['/decade']);
  }

  navigateToArtists() {
    this.router.navigate(['/artists']);
  }

  navigateToHighScore() {
    this.router.navigate(['/high-score']);
  }

  navigateToSettings() {
    this.router.navigate(['/settings']);
  }
}
