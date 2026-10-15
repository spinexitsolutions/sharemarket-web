import { BlurText } from "../ui/BlurText";
import { Reveal } from "../ui/Reveal";

export function SectionHeading({
  eyebrow,
  title,
  accent,
  description,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  description?: string;
  align?: "left" | "center";
}) {
  const center = align === "center";
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <Reveal y={20}>
        <span className="eyebrow">{eyebrow}</span>
      </Reveal>
      <h2 className="mt-6 text-[clamp(2.4rem,5.5vw,4.6rem)] font-medium leading-[0.98] tracking-[-0.04em]">
        <BlurText text={title} wordClassName="text-shine" />
        {accent && (
          <>
            {" "}
            <BlurText text={accent} delay={0.15} wordClassName="font-serif italic font-normal tracking-[-0.01em] text-accent pr-1" />
          </>
        )}
      </h2>
      {description && (
        <Reveal delay={0.2} y={24}>
          <p className={`mt-6 max-w-xl text-base leading-relaxed text-bone/55 md:text-lg ${center ? "mx-auto" : ""}`}>{description}</p>
        </Reveal>
      )}
    </div>
  );
}
