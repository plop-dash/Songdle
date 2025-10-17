import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { SongGame, Song } from '../shared/song-game/song-game';

interface Artist {
  artistId: number;
  artistName: string;
}

@Component({
  selector: 'app-artists',
  standalone: true,
  imports: [CommonModule, SongGame],
  templateUrl: './artists.html',
})
export class Artists implements OnInit {
  // Artist data
  artistData: Artist[] = [
    { artistId: 829142092, artistName: 'Morgan Wallen' },
    { artistId: 390647681, artistName: 'Sabrina Carpenter' },
    { artistId: 368183298, artistName: 'Kendrick Lamar' },
    { artistId: 914125510, artistName: 'Shaboozey' },
    { artistId: 1446365464, artistName: 'Tate McRae' },
    { artistId: 1587414058, artistName: 'Benson Boone' },
    { artistId: 277293880, artistName: 'Lady Gaga' },
    { artistId: 278873078, artistName: 'Bruno Mars' },
    { artistId: 1462541757, artistName: 'Teddy Swims' },
    { artistId: 320569549, artistName: 'Justin Bieber' },
    { artistId: 1478164763, artistName: 'HUNTR/X' },
    { artistId: 1572671688, artistName: 'Alex Warren' },
    { artistId: 267251475, artistName: 'Leon Thomas' },
    { artistId: 1820264141, artistName: 'Saja Boys' },
    { artistId: 1487253329, artistName: 'Olivia Dean' },
    { artistId: 1044417443, artistName: 'Ravyn Lenae' },
    { artistId: 690126399, artistName: 'Kehlani' },
    { artistId: 1589842503, artistName: 'sombr' },
    { artistId: 95705522, artistName: 'Chris Brown' },
    { artistId: 642591128, artistName: 'Bryson Tiller' },
    { artistId: 1822335096, artistName: 'Rumi' },
    { artistId: 1240921740, artistName: 'Jordan Davis' },
    { artistId: 1475275447, artistName: 'Mariah the Scientist' },
    { artistId: 815635315, artistName: 'Luke Combs' },
    { artistId: 1482508209, artistName: 'BigXthaPlug' },
  ];

  songs: Song[] = [];
  isLoading = true;

  constructor(private http: HttpClient) {}

  async ngOnInit() {
    await this.loadSongs();
    this.isLoading = false;
  }

  selectRandomItems<T>(array: T[], count: number): T[] {
    const shuffled = [...array].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  async getTopSongsForMultipleArtists(artists: Artist[]): Promise<Song[]> {
    const artistIds = artists.map((a) => a.artistId).join(',');
    const url = `https://itunes.apple.com/lookup?id=${artistIds}&entity=song&limit=15`;

    try {
      const response: any = await firstValueFrom(this.http.get(url));

      if (!response.results || response.results.length === 0) {
        return [];
      }

      const songs = response.results
        .filter(
          (result: any) =>
            result.wrapperType === 'track' && result.kind === 'song'
        )
        .map(
          (song: any): Song => ({
            artistId: song.artistId,
            artistName: song.artistName,
            trackName: song.trackName,
            trackId: song.trackId,
            previewUrl: song.previewUrl,
            collectionName: song.collectionName,
            albumArtwork: song.artworkUrl100,
          })
        );

      return songs;
    } catch (error) {
      console.error('Error getting songs for artists:', error);
      return [];
    }
  }

  async loadSongs() {
    const randomArtists = this.selectRandomItems(this.artistData, 5);

    const allSongs = await this.getTopSongsForMultipleArtists(randomArtists);

    // Group songs by artist to ensure we get one song per artist
    const songsByArtist = new Map<number, Song[]>();

    allSongs.forEach((song) => {
      if (song.previewUrl) {
        if (!songsByArtist.has(song.artistId)) {
          songsByArtist.set(song.artistId, []);
        }
        songsByArtist.get(song.artistId)!.push(song);
      }
    });

    // Select one random song from each artist
    this.songs = [];
    randomArtists.forEach((artist) => {
      const artistSongs = songsByArtist.get(artist.artistId);
      if (artistSongs && artistSongs.length > 0) {
        const randomSong = this.selectRandomItems(artistSongs, 1)[0];
        this.songs.push(randomSong);
      }
    });

    if (this.songs.length < 5) {
      console.warn(`Only got ${this.songs.length} songs with preview URLs from unique artists`);
    }
  }

  onGameComplete(score: number) {
    console.log('Game completed with score:', score);
  }
}
