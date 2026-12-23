import Image from "next/image";
import type { Shot as ShotType } from "@/content/types";
import s from "./work.module.css";

export function Shot({ shot, priority, sizes = "(max-width: 900px) 100vw, 66vw" }: { shot: ShotType; priority?: boolean; sizes?: string }) {
  return (
    <figure className={s.shot}>
      <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes={sizes} preload={priority} />
      <figcaption className="small muted">{shot.caption}</figcaption>
    </figure>
  );
}
