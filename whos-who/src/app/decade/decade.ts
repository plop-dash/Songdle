import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { SongGame, Song } from '../shared/song-game/song-game';

@Component({
  selector: 'app-decade',
  standalone: true,
  imports: [CommonModule, SongGame],
  templateUrl: './decade.html',
})
export class Decade {
  songs: Song[] = [];
  isLoading = false;
  selectedDecade: string | null = null;
  showDecadeSelection = true;

  decadeRanges: Record<string, [number, number]> = {
    '1970s': [1970, 1979],
    '1980s': [1980, 1989],
    '1990s': [1990, 1999],
    '2000s': [2000, 2009],
    '2010s': [2010, 2019],
    '2020s': [2020, 2029],
  };

  constructor(private http: HttpClient) {}

  get decades(): string[] {
    return Object.keys(this.decadeRanges);
  }

  async selectDecade(decade: string) {
    this.selectedDecade = decade;
    this.showDecadeSelection = false;
    this.isLoading = true;
    await this.loadSongs(decade);
    this.isLoading = false;
  }

  async loadSongs(decade: string) {
    try {
      const [startYear, endYear] = this.decadeRanges[decade];
      const genres = ['pop', 'rock', 'hip hop', 'country', 'r&b', 'dance', 'electronic'];

      const needed = 5;
      const pool: any[] = [];
      const triedGenres = new Set<string>();
      let attempts = 0;
      const maxAttempts = 30;

      // Build song pool from selected decade and various genres
      while (pool.length < needed && attempts < maxAttempts) {
        attempts++;
        const genre = genres[Math.floor(Math.random() * genres.length)];

        // Skip recently tried genres sometimes
        if (triedGenres.has(genre) && Math.random() < 0.5) continue;
        triedGenres.add(genre);

        const url = `https://itunes.apple.com/search?term=${encodeURIComponent(
          genre
        )}&media=music&entity=song&limit=50`;

        try {
          const response: any = await firstValueFrom(this.http.get(url));
          const results: any[] = (response && response.results) || [];

          // Filter by selected decade
          const filtered = results.filter((s) => {
            if (!s || !s.previewUrl || !s.releaseDate) return false;
            const year = new Date(s.releaseDate).getFullYear();
            return year >= startYear && year <= endYear;
          });

          // Add unique songs to pool
          for (const s of filtered) {
            if (!pool.find((p) => p.trackId === s.trackId)) pool.push(s);
            if (pool.length >= needed) break;
          }
        } catch (error) {
          console.warn('iTunes fetch error', error);
        }
      }

      // Convert to Song format
      this.songs = pool
        .sort(() => Math.random() - 0.5)
        .slice(0, needed)
        .map((track): Song => ({
          artistId: track.artistId,
          artistName: track.artistName,
          trackName: track.trackName,
          trackId: track.trackId,
          previewUrl: track.previewUrl,
          collectionName: track.collectionName,
          albumArtwork: track.artworkUrl100,
        }))
        .filter((song) => song.previewUrl);

      if (this.songs.length < 5) {
        console.warn(`Only got ${this.songs.length} songs with preview URLs`);
      }
    } catch (error) {
      console.error('Error loading decade songs:', error);
    }
  }

  onGameComplete(score: number) {
    console.log('Game completed with score:', score);
    // Reset to decade selection
    this.showDecadeSelection = true;
    this.selectedDecade = null;
    this.songs = [];
  }

  goBackToSelection() {
    this.showDecadeSelection = true;
    this.selectedDecade = null;
    this.songs = [];
    this.isLoading = false;
  }
}
