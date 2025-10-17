import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StorageService, Difficulty } from '../services/storage.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './settings.html',
})
export class Settings implements OnInit {
  currentDifficulty: Difficulty = 'easy';

  constructor(
    private router: Router,
    private storageService: StorageService
  ) {}

  ngOnInit() {
    this.currentDifficulty = this.storageService.getDifficulty();
  }

  setDifficulty(difficulty: Difficulty) {
    this.currentDifficulty = difficulty;
    this.storageService.setDifficulty(difficulty);
  }

  goBack() {
    this.router.navigate(['/']);
  }
}
