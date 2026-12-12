import irorunAudio from "@/assets/Irorun.mp3.asset.json";
import irorunArt from "@/assets/irorun-artwork.jpg.asset.json";
import igbagboArt from "@/assets/igbagbo-mi-artwork.jpg.asset.json";
import igbagboAudio from "@/assets/Igbagbo-Mi.mp3.asset.json";

export interface Song {
  id: number;
  title: string;
  artist: string;
  artwork: string;
  audioUrl: string;
  duration?: string;
  isPremium?: boolean;
  album: string;
}

export interface Album {
  id: string;
  title: string;
  /** Shown as a small badge next to the album title. */
  badge?: string;
}

/** Newest album first — this is the order listeners see in the Library. */
export const albums: Album[] = [
  { id: "grace-and-gravity", title: "Grace & Gravity", badge: "New" },
  { id: "alkebulan", title: "Alkebulan" },
];

export const songs: Song[] = [
  // Grace & Gravity (working title) — newest album, shown first
  {
    id: 13,
    title: "Igbagbo mi (My Faith)",
    artist: "Bode Nathaniel",
    artwork: igbagboArt.url,
    audioUrl: igbagboAudio.url,
    duration: "0:00",
    album: "grace-and-gravity"
  },
  // Alkebulan album
  {
    id: 12,
    title: "Irorun",
    artist: "Bode Nathaniel",
    artwork: irorunArt.url,
    audioUrl: irorunAudio.url,
    duration: "0:00",
    album: "alkebulan"
  },
  {
    id: 9,
    title: "Ìsinmi",
    artist: "Bode Nathaniel feat. Franc White",
    artwork: "/lovable-uploads/isinmi-artwork.png",
    audioUrl: "/songs/Isinmi.mp3",
    duration: "0:00",
    album: "alkebulan"
  },
  {
    id: 5,
    title: "Give Thanks",
    artist: "Bode Nathaniel",
    artwork: "/lovable-uploads/give-thanks-artwork.png",
    audioUrl: "/songs/Give-Thanks.mp3",
    duration: "0:00", // Will be updated by audio element
    album: "alkebulan"
  },
  {
    id: 1,
    title: "Alkebulan",
    artist: "Bode Nathaniel",
    artwork: "/lovable-uploads/alkebulan-artwork-new.jpeg",
    audioUrl: "/songs/Alkebulan.mp3",
    duration: "0:00", // Will be updated by audio element
    album: "alkebulan"
  },
  {
    id: 8,
    title: "Life",
    artist: "Bode Nathaniel",
    artwork: "/lovable-uploads/life-artwork.png",
    audioUrl: "/songs/Life.mp3",
    duration: "0:00",
    album: "alkebulan"
  },
  {
    id: 4,
    title: "Fire",
    artist: "Bode Nathaniel",
    artwork: "/lovable-uploads/fire-artwork-new.png",
    audioUrl: "/songs/Fire.mp3",
    duration: "0:00", // Will be updated by audio element
    album: "alkebulan"
  },
  {
    id: 10,
    title: "Angeli",
    artist: "Bode Nathaniel",
    artwork: "/lovable-uploads/angeli-artwork.png",
    audioUrl: "/songs/Angel.mp3",
    duration: "0:00",
    album: "alkebulan"
  },
  {
    id: 2,
    title: "Oyoyo",
    artist: "Bode Nathaniel",
    artwork: "/lovable-uploads/oyoyo-artwork-new.png",
    audioUrl: "/songs/Oyoyo.mp3",
    duration: "0:00", // Will be updated by audio element
    album: "alkebulan"
  },
  {
    id: 3,
    title: "Love",
    artist: "Bode Nathaniel",
    artwork: "/lovable-uploads/74cb0a2d-58c7-4be3-a188-27a043b76a3d.png",
    audioUrl: "/songs/Love-2.mp3",
    duration: "0:00", // Will be updated by audio element
    isPremium: true,
    album: "alkebulan"
  },
  {
    id: 6,
    title: "Ma f'ayo fo",
    artist: "Bode Nathaniel",
    artwork: "/lovable-uploads/ma-fayo-fo-artwork.png",
    audioUrl: "/songs/Ma-Fayo-Fo.mp3?v=" + Date.now(),
    duration: "0:00", // Will be updated by audio element
    isPremium: true,
    album: "alkebulan"
  },
];
