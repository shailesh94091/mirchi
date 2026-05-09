import { useEffect, useState } from "react";

export default function CountdownTimer({ targetDays = 2 }) {
  const target = useState(() => Date.now() + targetDays * 24 * 60 * 60 * 1000)[0];
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, target - now);
  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / (1000 * 60)) % 60);
  const s = Math.floor((diff / 1000) % 60);
  const Cell = ({ v, l }) => (
    <div className="text-white text-center">
      <span className="font-display text-3xl md:text-5xl font-extrabold block leading-none tabular-nums">{String(v).padStart(2, "0")}</span>
      <span className="font-bold uppercase tracking-widest text-[10px] opacity-70">{l}</span>
    </div>
  );
  return (
    <div className="flex gap-4 md:gap-6 items-center" data-testid="countdown-timer">
      <Cell v={d} l="Days" />
      <span className="font-display text-3xl md:text-5xl font-extrabold opacity-30">:</span>
      <Cell v={h} l="Hours" />
      <span className="font-display text-3xl md:text-5xl font-extrabold opacity-30">:</span>
      <Cell v={m} l="Mins" />
      <span className="font-display text-3xl md:text-5xl font-extrabold opacity-30">:</span>
      <Cell v={s} l="Secs" />
    </div>
  );
}
