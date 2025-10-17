import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Song } from '../shared/song-game/song-game';

/**
 * iTunes Music Service
 * Uses Apple's iTunes Search API - no CORS issues, no authentication required
 */

export interface iTunesSearchResponse {
  tracks: Song[];
  total: number;
}

// Raw iTunes API response interfaces
interface iTunesApiTrack {
  trackId: number;
  trackName: string;
  artistName: string;
  collectionName: string;
  artworkUrl100: string;
  previewUrl: string;
}

interface iTunesApiResponse {
  resultCount: number;
  results: iTunesApiTrack[];
}

@Injectable({
  providedIn: 'root',
})
export class iTunesService {
  private readonly ITUNES_API = 'https://itunes.apple.com/search';

  constructor(private http: HttpClient) {}

  /**
   * Search for tracks using iTunes API
   * @param query Search query
   * @param limit Number of results (max 200)
   */
  searchTracks(
    query: string,
    limit: number = 50,
    offset: number = 0
  ): Observable<iTunesSearchResponse> {
    const url = `${this.ITUNES_API}?term=${encodeURIComponent(
      query
    )}&media=music&entity=song&limit=${limit}&offset=${offset}`;

    return this.http.get<iTunesApiResponse>(url).pipe(
      map((response) => {
        const tracks: Song[] = response.results.map((track): Song => ({
          artistId: track.trackId,
          artistName: track.artistName,
          trackName: track.trackName,
          trackId: track.trackId,
          previewUrl: track.previewUrl,
          collectionName: track.collectionName,
          albumArtwork: track.artworkUrl100,
        }));

        return {
          tracks,
          total: response.resultCount,
        };
      })
    );
  }

  /**
   * Get a random track with preview
   * @param maxAttempts Maximum number of attempts to find a track with preview
   */
  getRandomTrack(maxAttempts: number = 10): Observable<Song> {
    return new Observable((observer) => {
      const tryGetTrack = (attemptsLeft: number) => {
        if (attemptsLeft <= 0) {
          observer.error(new Error('Could not find a track with preview'));
          return;
        }

        // Generate random search query (random letter or common word)
        // const searchTerms = ['a', 'the', 'love', 'you', 'me', 'life', 'time', 'world', 'heart', 'night'];
        // const randomTerm = searchTerms[Math.floor(Math.random() * searchTerms.length)];
        const randomChar = String.fromCharCode(
          97 + Math.floor(Math.random() * 26)
        );
        const randomIndex = Math.floor(Math.random() * 1000);
        this.searchTracks(randomChar, 50, randomIndex).subscribe({
          next: (response) => {
            // Filter tracks that have preview URLs
            const tracksWithPreview = response.tracks.filter(
              (track) => track.previewUrl
            );

            if (tracksWithPreview.length > 0) {
              const randomTrack =
                tracksWithPreview[
                  Math.floor(Math.random() * tracksWithPreview.length)
                ];
              observer.next(randomTrack);
              observer.complete();
            } else {
              // No tracks with preview, try again
              tryGetTrack(attemptsLeft - 1);
            }
          },
          error: (err) => {
            console.error('iTunes search error:', err);
            tryGetTrack(attemptsLeft - 1);
          },
        });
      };

      tryGetTrack(maxAttempts);
    });
  }

  /**
   * Get track by ID
   */
  getTrack(trackId: number): Observable<Song> {
    const url = `${this.ITUNES_API}?id=${trackId}`;

    return this.http.get<iTunesApiResponse>(url).pipe(
      map((response) => {
        const track = response.results[0];
        return {
          artistId: track.trackId,
          artistName: track.artistName,
          trackName: track.trackName,
          trackId: track.trackId,
          previewUrl: track.previewUrl,
          collectionName: track.collectionName,
          albumArtwork: track.artworkUrl100,
        };
      })
    );
  }
}
