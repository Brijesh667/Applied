import { cn } from "@/lib/utils";
import SpotlightCard from "./SpotlightCard-TS-TW.jsx";

/**
 * Bento Grid (StashUI: bento-grid)
 * Applied's dark stage treatment: flat cards, 1px rule, full-bleed visual
 * header, then title and copy. The catalogue's span/header/icon API is kept.
 */
export const BentoGrid = ({ className, children }) => {
  return (
    <div
      className={cn(
        "mx-auto grid max-w-7xl grid-cols-1 gap-4 md:auto-rows-[23rem] md:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {children}
    </div>
  );
};

export const BentoGridItem = ({
  className,
  title,
  description,
  header,
  icon,
  headerClassName,
  children,
}) => {
  return (
    <SpotlightCard
      className={cn(
        "surface-card group/bento relative flex h-full flex-col overflow-hidden rounded-[18px] border border-rule bg-surface/80 transition-colors duration-200 hover:border-primary/40",
        className,
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden border-b border-rule bg-sunken",
          headerClassName || "h-40",
        )}
      >
        {header}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        {icon ? <div className="text-primary">{icon}</div> : null}
        <h3 className="text-[19px] leading-[1.25] font-semibold tracking-[-0.01em] text-ink">
          {title}
        </h3>
        <p className="text-[14px] leading-[1.6] text-ink-soft">{description}</p>
        {children}
      </div>
    </SpotlightCard>
  );
};
