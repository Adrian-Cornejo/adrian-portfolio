import { useCallback, useEffect, useRef, useState } from "react";
import { MusicBox } from "./musicBox";

/** Music must start from a user gesture (browser autoplay rules): call `play`/`toggle` from a click. */
export function useMusicBox() {
  const boxRef = useRef<MusicBox | null>(null);
  const [playing, setPlaying] = useState(false);
  const pausedByVisibility = useRef(false);

  const getBox = () => {
    boxRef.current ??= new MusicBox();
    return boxRef.current;
  };

  const play = useCallback(async () => {
    try {
      await getBox().start();
      setPlaying(true);
    } catch (error) {
      console.error("No se pudo iniciar la música", error);
      setPlaying(false);
    }
  }, []);

  const pause = useCallback(() => {
    boxRef.current?.stop();
    setPlaying(false);
  }, []);

  const toggle = useCallback(() => (playing ? pause() : void play()), [playing, pause, play]);

  // Stop in background tabs and resume when the visitor comes back.
  useEffect(() => {
    const onVisibilityChange = () => {
      const box = boxRef.current;
      if (!box) return;
      if (document.hidden && box.isPlaying) {
        pausedByVisibility.current = true;
        box.stop();
      } else if (!document.hidden && pausedByVisibility.current) {
        pausedByVisibility.current = false;
        void box.start();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  useEffect(() => () => boxRef.current?.dispose(), []);

  return { playing, play, pause, toggle };
}
