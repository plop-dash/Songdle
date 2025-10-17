import {
  Component,
  Input,
  OnInit,
  OnDestroy,
  OnChanges,
  SimpleChanges,
  Output,
  EventEmitter,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { StorageService } from '../../services/storage.service';

export interface Song {
  artistId: number;
  artistName: string;
  trackName: string;
  trackId: number;
  previewUrl: string;
  collectionName: string;
  albumArtwork: string;
}

@Component({
  selector: 'app-song-game',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './song-game.html',
})
export class SongGame implements OnInit, OnDestroy, OnChanges {
  @Input() songs: Song[] = [];
  @Input() gameMode: 'random' | 'decade' | 'artists' = 'random';
  @Input() isLoading = false;
  @Output() gameComplete = new EventEmitter<number>();

  // Game state
  currentSongIndex = 0;
  totalScore = 0;
  userGuess = '';
  currentTry = 1;
  isPlaying = false;
  gameOver = false;
  showFeedback = false;
  isCorrect = false;
  songResults: boolean[] = []; // Track if each song was answered correctly
  hasStarted = false;

  difficulty: 'easy' | 'medium' | 'hard' = 'easy';
  maxTries = 5;
  maxTime = 120;
  pointsPerTry = [20, 16, 12, 8, 4];

  // Timer (per song)
  timeRemaining = 120;
  timerInterval: any;

  // Audio
  audio: HTMLAudioElement | null = null;
  currentTime = 0;
  duration = 0;
  audioInterval: any;

  constructor(private router: Router, private storageService: StorageService) {}

  ngOnInit() {
    this.loadDifficulty();
  }

  ngOnChanges(changes: SimpleChanges) {
    // Start the timer when loading finishes and game hasn't started yet
    if (
      changes['isLoading'] &&
      !changes['isLoading'].currentValue &&
      !this.hasStarted &&
      this.songs.length > 0
    ) {
      this.hasStarted = true;
      this.startTimer();
    }
  }

  ngOnDestroy() {
    this.cleanup();
  }

  cleanup() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
    if (this.audioInterval) {
      clearInterval(this.audioInterval);
    }
    if (this.audio) {
      this.audio.pause();
      this.audio = null;
    }
  }

  loadDifficulty() {
    this.difficulty = this.storageService.getDifficulty();

    // Set difficulty parameters
    switch (this.difficulty) {
      case 'easy':
        this.maxTries = 5;
        this.maxTime = 120;
        this.pointsPerTry = [20, 16, 12, 8, 4];
        break;
      case 'medium':
        this.maxTries = 3;
        this.maxTime = 60;
        this.pointsPerTry = [20, 13, 7];
        break;
      case 'hard':
        this.maxTries = 1;
        this.maxTime = 30;
        this.pointsPerTry = [20];
        break;
    }

    this.timeRemaining = this.maxTime;
  }

  startTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }

    this.timeRemaining = this.maxTime;

    // Log current song
    if (this.songs.length > 0) {
      const currentSong = this.songs[this.currentSongIndex];
      console.log(
        `\n🎵 NOW PLAYING: Song ${this.currentSongIndex + 1} of ${
          this.songs.length
        }`
      );
      console.log(`Track: "${currentSong.trackName}"`);
      console.log(`Artist: ${currentSong.artistName}`);
      console.log(`Album: ${currentSong.collectionName}`);
    }

    this.timerInterval = setInterval(() => {
      this.timeRemaining--;

      if (this.timeRemaining <= 0) {
        // Time's up for this song, move to next
        this.nextSong();
      }
    }, 1000);
  }

  resetTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
    this.startTimer();
  }

  togglePlay() {
    const currentSong = this.songs[this.currentSongIndex];

    if (!this.audio) {
      this.audio = new Audio(currentSong.previewUrl);
      this.audio.addEventListener('loadedmetadata', () => {
        this.duration = this.audio!.duration;
      });
      this.audio.addEventListener('ended', () => {
        this.isPlaying = false;
        this.currentTime = 0;
        if (this.audioInterval) {
          clearInterval(this.audioInterval);
        }
      });
    }

    if (this.isPlaying) {
      this.audio.pause();
      this.isPlaying = false;
      if (this.audioInterval) {
        clearInterval(this.audioInterval);
      }
    } else {
      this.audio.play();
      this.isPlaying = true;

      // Update progress
      this.audioInterval = setInterval(() => {
        if (this.audio) {
          this.currentTime = this.audio.currentTime;
        }
      }, 100);
    }
  }

  seekAudio(event: MouseEvent) {
    if (!this.audio || !this.duration) return;

    const progressBar = event.currentTarget as HTMLElement;
    const rect = progressBar.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const percentage = clickX / rect.width;
    const newTime = percentage * this.duration;

    this.audio.currentTime = newTime;
    this.currentTime = newTime;
  }

  submitGuess() {
    if (!this.userGuess.trim()) return;

    const currentSong = this.songs[this.currentSongIndex];
    const guess = this.userGuess.toLowerCase().trim();

    // Determine what to check based on game mode
    let correctAnswer: string;
    if (this.gameMode === 'artists') {
      // For artists mode, guess the artist name
      correctAnswer = currentSong.artistName.toLowerCase().trim();
    } else {
      // For random and decade modes, guess the track name
      correctAnswer = currentSong.trackName.toLowerCase().trim();
    }

    this.isCorrect = guess === correctAnswer;
    this.showFeedback = true;

    if (this.isCorrect) {
      // Add points based on try number
      const points = this.pointsPerTry[this.currentTry - 1] || 0;
      this.totalScore += points;

      // Move to next song after delay
      setTimeout(() => {
        this.nextSong();
      }, 2000);
    } else {
      // Wrong answer
      this.currentTry++;

      if (this.currentTry > this.maxTries) {
        // Out of tries, show answer and move to next song
        setTimeout(() => {
          this.nextSong();
        }, 3000);
      } else {
        // Hide feedback after delay to allow another try
        setTimeout(() => {
          this.showFeedback = false;
          this.userGuess = '';
        }, 1500);
      }
    }
  }

  nextSong() {
    // Track whether this song was answered correctly
    this.songResults.push(this.isCorrect);

    this.showFeedback = false;
    this.userGuess = '';
    this.currentTry = 1;

    // Clean up audio
    if (this.audio) {
      this.audio.pause();
      this.audio = null;
    }
    this.isPlaying = false;
    this.currentTime = 0;
    this.duration = 0;
    if (this.audioInterval) {
      clearInterval(this.audioInterval);
    }

    this.currentSongIndex++;

    if (this.currentSongIndex >= this.songs.length) {
      this.endGame();
    } else {
      // Reset isCorrect for next song
      this.isCorrect = false;
      // Reset timer for next song
      this.resetTimer();
    }
  }

  endGame() {
    if (this.gameOver) return; // Prevent multiple calls

    this.gameOver = true;
    this.cleanup();
    this.saveScore();
    this.gameComplete.emit(this.totalScore);
  }

  saveScore() {
    this.storageService.addHighScore(this.totalScore, this.gameMode);
  }

  playAgain() {
    // Reset game state and emit to parent to fetch new songs
    this.currentSongIndex = 0;
    this.totalScore = 0;
    this.userGuess = '';
    this.currentTry = 1;
    this.gameOver = false;
    this.showFeedback = false;
    this.isCorrect = false;
    this.songResults = [];
    this.hasStarted = false;

    // Navigate back to the current game mode
    this.router.navigate([`/${this.gameMode}`]);
  }

  goHome() {
    this.router.navigate(['/']);
  }

  get currentSong() {
    return this.songs[this.currentSongIndex];
  }

  get progressPercent() {
    return this.duration > 0 ? (this.currentTime / this.duration) * 100 : 0;
  }

  get timePercent() {
    return (this.timeRemaining / this.maxTime) * 100;
  }

  get triesRemaining() {
    return this.maxTries - this.currentTry + 1;
  }

  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  get guessPrompt(): string {
    return this.gameMode === 'artists'
      ? 'Who is the artist?'
      : 'What is the song name?';
  }

  get guessPlaceholder(): string {
    return this.gameMode === 'artists'
      ? 'Enter artist name...'
      : 'Enter song name...';
  }

  get guessInstructions(): string {
    return this.gameMode === 'artists'
      ? 'Play the song and guess the artist!'
      : 'Play the song and guess the track name!';
  }

  get correctAnswerText(): string {
    const currentSong = this.songs[this.currentSongIndex];
    if (this.gameMode === 'artists') {
      return currentSong?.artistName || '';
    } else {
      return currentSong?.trackName || '';
    }
  }
}
