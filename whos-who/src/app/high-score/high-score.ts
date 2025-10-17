import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StorageService, GameScore } from '../services/storage.service';

@Component({
  selector: 'app-high-score',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './high-score.html',
})
export class HighScore implements OnInit {
  allScores: GameScore[] = [];
  displayedScores: GameScore[] = [];
  selectedGameMode: string = 'all';

  constructor(
    private router: Router,
    private storageService: StorageService
  ) {}

  ngOnInit() {
    this.loadScores();
  }

  loadScores() {
    this.allScores = this.storageService.getHighScores();
    this.updateDisplayedScores();
  }

  selectGameMode(gameMode: string) {
    this.selectedGameMode = gameMode;
    this.updateDisplayedScores();
  }

  updateDisplayedScores() {
    if (this.selectedGameMode === 'all') {
      this.displayedScores = this.allScores.slice(0, 10);
    } else {
      this.displayedScores = this.storageService
        .getHighScoresByGameMode(this.selectedGameMode)
        .slice(0, 10);
    }
  }

  formatGameMode(gameMode: string): string {
    const modeMap: { [key: string]: string } = {
      random: '🎲 Random',
      decade: '📅 Decade',
      artists: '🎤 Artists',
      artist: '🎤 Artist',
    };
    return modeMap[gameMode] || gameMode;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  }

  clearScores() {
    if (
      confirm(
        'Are you sure you want to clear all high scores? This cannot be undone.'
      )
    ) {
      this.storageService.clearAllScores();
      this.loadScores();
    }
  }

  goBack() {
    this.router.navigate(['/']);
  }
}
