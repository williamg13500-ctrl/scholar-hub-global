import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, VolumeX, RotateCcw, ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import wolfPoster from "@/assets/wolf-welcome-poster.jpg";
import wolfVideoAsset from "@/assets/media/wolf-welcome.mp4.asset.json";

/**
 * Cinematic welcome sequence for Scholars University.
 *
 * Real HTML5 <video> architecture: drop an MP4 (and optional WebM) at the paths
 * in WELCOME_VIDEO below and it plays automatically. When no file is present the
 * component gracefully degrades to the cinematic poster artwork — it never
 * pretends a video exists.
 */
export const WELCOME_VIDEO = {
  mp4: (wolfVideoAsset as { url: string }).url,
  webm: "",
  poster: wolfPoster,
  /** Optional howl audio track; only ever played after a user gesture. */
  audio: "/media/wolf-howl.mp3",
};

const PILLARS = ["LEARN", "BUILD", "PROVE", "RESEARCH", "INNOVATE"];

/** Fraction of the video at which the wolf raises its head and howls. */
const HOWL_AT = 0.72;

const WolfWelcome = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const howlPlayedRef = useRef(false);
  const [hasVideo, setHasVideo] = useState(true);
  const [muted, setMuted] = useState(true);
  const [cinematic, setCinematic] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setReduced(true);
      setCinematic(false);
    }
  }, []);

  const endIntro = () => setCinematic(false);

  /** One lone wolf, once: never layer the howl over itself. */
  const playHowl = () => {
    const a = audioRef.current;
    if (!a || howlPlayedRef.current) return;
    if (!a.paused && !a.ended) return;
    howlPlayedRef.current = true;
    a.currentTime = 0;
    a.volume = 0.85;
    void a.play().catch(() => undefined);
  };


  /** Fires the howl at the moment the wolf lifts its head, only with sound on. */
  const syncHowl = () => {

    const v = videoRef.current;
    if (!v || muted || !v.duration) return;
    const at = v.currentTime / v.duration;
    // The video loops: arm the next howl again once playback wraps to the start.
    if (at < HOWL_AT) {
      howlPlayedRef.current = false;
      return;
    }
    playHowl();
  };

  const replay = () => {
    setCinematic(true);
    howlPlayedRef.current = false;
    const a = audioRef.current;
    if (a) {
      a.pause();
      a.currentTime = 0;
    }
    const v = videoRef.current;
    if (v) {
      v.currentTime = 0;
      void v.play().catch(() => undefined);
    }
  };

  const toggleSound = () => {
    const v = videoRef.current;
    const next = !muted;
    setMuted(next);
    if (v) {
      v.muted = next;
      if (!next) void v.play().catch(() => undefined);
    }
    if (next) {
      // Muting: stop the howl immediately.
      const a = audioRef.current;
      if (a) a.pause();
      return;
    }
    // Unmuting: only howl now if the wolf has already raised its head (or there
    // is no video at all); otherwise wait for the real moment via syncHowl().
    const past = !v || !v.duration || v.currentTime / v.duration >= HOWL_AT;

    howlPlayedRef.current = false;
    if (past) playHowl();
  };


  return (
    <section
      aria-label="Welcome to Scholars University"
      className="relative w-full overflow-hidden bg-background"
    >
      <motion.div
        animate={{ height: cinematic ? "88svh" : "min(56.25vw, 72svh)" }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        initial={false}
        className="relative w-full"
        style={{ minHeight: "38rem" }}
      >
        {/* Video / poster layer */}
        {hasVideo ? (
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover"
            poster={wolfPoster}
            autoPlay={!reduced}
            muted={muted}
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
            onTimeUpdate={syncHowl}
            onError={() => setHasVideo(false)}
          >
            <source src={WELCOME_VIDEO.mp4} type="video/mp4" />
          </video>
        ) : (
          <img
            src={wolfPoster}
            alt="A wolf walking through the illuminated Scholars University gateway at night"
            className="absolute inset-0 h-full w-full object-cover"
            width={1920}
            height={1080}
          />
        )}

        {/* Real wolf howl — public-domain recording, plays only after sound is enabled */}
        <audio ref={audioRef} src={WELCOME_VIDEO.audio} preload="none" aria-hidden="true" />

        {/* Atmosphere */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/20 to-background" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-transparent to-background/60" />

        {/* Overlay copy */}
        <div className="absolute inset-0 flex items-center">
          <div className="container mx-auto px-5 sm:px-6">
            <AnimatePresence>
              <motion.div
                key="copy"
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, ease: "easeOut", delay: 0.15 }}
                className="max-w-2xl"
              >
                <p className="font-heading text-[11px] font-semibold uppercase tracking-[0.34em] text-primary sm:text-xs">
                  {PILLARS.join(" · ")}
                </p>
                <h1 className="mt-4 font-display text-[2.1rem] font-bold leading-[1.05]  text-foreground sm:text-5xl lg:text-[3.9rem]">
                  SCHOLARS UNIVERSITY
                </h1>
                <p className="mt-4 font-heading text-base tracking-[0.18em] text-muted-foreground sm:text-lg">
                  LEARN TODAY. LEAD TOMORROW.
                </p>

                <p className="mt-4 max-w-lg text-sm leading-relaxed text-foreground sm:text-base">Online technology education and a software studio for learners and businesses.</p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Button asChild size="lg"><Link to="/portal/application">Apply Now</Link></Button>
                  <Button asChild size="lg" variant="cinematicOutline"><Link to="/programs">View Programs</Link></Button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Accessible controls */}
        <div className="absolute inset-x-5 bottom-5 z-10 flex flex-wrap justify-end gap-2">
          <Button variant="cinematicOutline"
            type="button"
            onClick={toggleSound}
            aria-label={muted ? "Turn sound on and hear the wolf howl" : "Mute welcome video"}
            aria-pressed={!muted}
            className={
              muted
                ? "flex h-11 items-center gap-2 rounded-full border border-primary/60 bg-primary/20 px-4 font-heading text-xs font-semibold uppercase tracking-[0.14em] text-primary backdrop-blur transition-colors hover:bg-primary/30"
                : "flex h-11 w-11 items-center justify-center rounded-full border border-border/60 bg-background/70 text-foreground backdrop-blur transition-colors hover:text-primary"
            }
          >
            {muted ? (
              <>
                <VolumeX size={16} /> Hear the howl
              </>
            ) : (
              <Volume2 size={17} />
            )}
          </Button>
          <Button variant="cinematicOutline"
            type="button"
            onClick={replay}
            aria-label="Replay the welcome sequence"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-border/60 bg-background/70 text-foreground backdrop-blur transition-colors hover:text-primary"
          >
            <RotateCcw size={16} />
          </Button>
          {cinematic && (
            <Button variant="cinematicOutline"
              type="button"
              onClick={endIntro}
              className="flex h-11 items-center gap-1.5 rounded-full border border-border/60 bg-background/70 px-4 font-heading text-xs font-semibold uppercase tracking-[0.16em] text-foreground backdrop-blur transition-colors hover:text-primary"
            >
              Skip Intro <ChevronDown size={14} />
            </Button>
          )}
        </div>
      </motion.div>
      <div className="circuit-line" />
    </section>
  );
};

export default WolfWelcome;
