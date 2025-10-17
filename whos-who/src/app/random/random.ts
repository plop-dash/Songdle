import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { iTunesService } from '../services/itunes.service';
import { SongGame, Song } from '../shared/song-game/song-game';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-random',
  standalone: true,
  imports: [CommonModule, SongGame],
  templateUrl: './random.html',
})
export class Random implements OnInit {
  songs: Song[] = [];
  isLoading = true;

  constructor(private itunes: iTunesService) {}

  async ngOnInit() {
    await this.loadSongs();
    this.isLoading = false;
  }

  async loadSongs() {
    try {
      // Create an array of 5 random track requests
      const trackRequests = Array(5)
        .fill(null)
        .map(() => this.itunes.getRandomTrack(10));

      // Execute all requests in parallel
      const tracks = await new Promise<Song[]>((resolve, reject) => {
        forkJoin(trackRequests).subscribe({
          next: (results) => resolve(results),
          error: (error) => reject(error),
        });
      });

      // Filter tracks that have preview URLs
      this.songs = tracks.filter((track) => track.previewUrl);

      if (this.songs.length < 5) {
        console.warn(`Only got ${this.songs.length} songs with preview URLs`);
      }
    } catch (error) {
      console.error('Error loading random songs:', error);
    }
  }

  onGameComplete(score: number) {
    console.log('Game completed with score:', score);
  }
}
