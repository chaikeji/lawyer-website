import React, { useEffect, useRef, useState } from "react";

const VIDEO_DURATION = 8;
const VIDEO_URL = "http://chaikeyu.oss-cn-beijing.aliyuncs.com/media/lawyer-hero-6-22.mp4";

export default function VideoBackground() {
  const videoRef = useRef(null);
  const pendingSeekRef = useRef(null);
  const [preloadMode, setPreloadMode] = useState("auto");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 639px)");
    const updatePreload = () => setPreloadMode(mobileQuery.matches ? "metadata" : "auto");

    updatePreload();
    mobileQuery.addEventListener?.("change", updatePreload);
    return () => mobileQuery.removeEventListener?.("change", updatePreload);
  }, []);

  useEffect(() => {
    const handleMouseMove = (event) => {
      const video = videoRef.current;

      if (!video || video.readyState < 1) return;

      const mouseRatio = Math.min(
        1,
        Math.max(0, event.clientX / window.innerWidth),
      );
      const targetTime = mouseRatio * VIDEO_DURATION;

      if (video.seeking) {
        pendingSeekRef.current = targetTime;
        return;
      }

      video.currentTime = targetTime;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const handleSeeked = () => {
    const video = videoRef.current;
    const pendingSeek = pendingSeekRef.current;

    if (!video || pendingSeek === null) return;

    pendingSeekRef.current = null;
    video.currentTime = pendingSeek;
  };

  return (
    <>
      <div
        className={`fixed inset-0 z-0 bg-[#0A0A0A] pointer-events-none ${
          failed ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden="true"
      />
      <video
        ref={videoRef}
        className="fixed inset-0 z-0 h-full w-full object-cover object-[50%_57%] pointer-events-none"
        src={VIDEO_URL}
        muted
        playsInline
        webkit-playsinline="true"
        preload={preloadMode}
        onError={() => setFailed(true)}
        onSeeked={handleSeeked}
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 z-10 pointer-events-none bg-black/65"
        aria-hidden="true"
      />
    </>
  );
}
