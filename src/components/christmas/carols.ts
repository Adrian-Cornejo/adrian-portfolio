/**
 * Melodies of traditional, public-domain carols, as [note, beats] pairs.
 * `null` is a rest. Pitches use scientific notation (C4 = middle C).
 */
export type MelodyNote = [pitch: string | null, beats: number];

export interface Carol {
  title: string;
  bpm: number;
  melody: MelodyNote[];
}

// James Lord Pierpont, 1857 — chorus.
const JINGLE_BELLS: Carol = {
  title: "Jingle Bells",
  bpm: 168,
  melody: [
    ["E5", 1], ["E5", 1], ["E5", 2],
    ["E5", 1], ["E5", 1], ["E5", 2],
    ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", 0.5],
    ["E5", 4],
    ["F5", 1], ["F5", 1], ["F5", 1.5], ["F5", 0.5],
    ["F5", 1], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5],
    ["E5", 1], ["D5", 1], ["D5", 1], ["E5", 1],
    ["D5", 2], ["G5", 2],
    ["E5", 1], ["E5", 1], ["E5", 2],
    ["E5", 1], ["E5", 1], ["E5", 2],
    ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", 0.5],
    ["E5", 4],
    ["F5", 1], ["F5", 1], ["F5", 1.5], ["F5", 0.5],
    ["F5", 1], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5],
    ["G5", 1], ["G5", 1], ["F5", 1], ["D5", 1],
    ["C5", 4],
  ],
};

// Traditional English carol (West Country).
const WE_WISH_YOU: Carol = {
  title: "We Wish You a Merry Christmas",
  bpm: 150,
  melody: [
    ["D5", 1],
    ["G5", 1], ["G5", 0.5], ["A5", 0.5], ["G5", 0.5], ["F#5", 0.5],
    ["E5", 1], ["E5", 1], ["E5", 1],
    ["A5", 1], ["A5", 0.5], ["B5", 0.5], ["A5", 0.5], ["G5", 0.5],
    ["F#5", 1], ["D5", 1], ["D5", 1],
    ["B5", 1], ["B5", 0.5], ["C6", 0.5], ["B5", 0.5], ["A5", 0.5],
    ["G5", 1], ["E5", 1], ["D5", 0.5], ["D5", 0.5],
    ["E5", 1], ["A5", 1], ["F#5", 1],
    ["G5", 3],
  ],
};

export const CAROLS: Carol[] = [JINGLE_BELLS, WE_WISH_YOU];

/** Beats of silence between carols. */
export const CAROL_GAP_BEATS = 3;
