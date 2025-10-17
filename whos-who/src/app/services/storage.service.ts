import { Injectable } from '@angular/core';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface GameScore {
  score: number;
  date: string;
  gameMode: string;
}

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  // difficulty settings
  getDifficulty(): Difficulty {
    const difficulty = localStorage.getItem('gameDifficulty') as Difficulty;
    return difficulty || 'easy';
  }

  setDifficulty(difficulty: Difficulty): void {
    localStorage.setItem('gameDifficulty', difficulty);
  }

  // high score settings
  getHighScores(): GameScore[] {
    const scores = localStorage.getItem('highScores');
    return scores ? JSON.parse(scores) : [];
  }

  addHighScore(score: number, gameMode: string): void {
    const scores = this.getHighScores();
    const newScore: GameScore = {
      score,
      date: new Date().toISOString(),
      gameMode,
    };

    scores.push(newScore);

    scores.sort((a, b) => b.score - a.score);
    const topScores = scores.slice(0, 50);

    localStorage.setItem('highScores', JSON.stringify(topScores));
  }

  getHighScoresByGameMode(gameMode: string): GameScore[] {
    const allScores = this.getHighScores();
    return allScores
      .filter((s) => s.gameMode === gameMode)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
  }

  clearAllScores(): void {
    localStorage.removeItem('highScores');
  }
}
