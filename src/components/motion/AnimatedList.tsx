import { type ReactNode } from "react";
import { motion } from "@/lib/motion";
import { Reveal } from "./FadeIn";

export interface AnimatedListProps<T> {
  items: T[];
  keyOf: (item: T, index: number) => string;
  children: (item: T, index: number) => ReactNode;
  className?: string;
  as?: "ul" | "div";
  staggerLimit?: number;
  enabled?: boolean;
}
export type StaggerGroupProps<T> = AnimatedListProps<T>;

/** Coleções grandes permanecem estáticas; a estrutura ul/li não muda. */
export function AnimatedList<T>({
  items, keyOf, children, className, as: Wrapper = "div",
  staggerLimit = motion.stagger.maxItems, enabled = true,
}: AnimatedListProps<T>) {
  const stagger = enabled && items.length <= Math.min(staggerLimit, motion.stagger.maxItems);
  const Item = Wrapper === "ul" ? "li" : "div";
  return (
    <Wrapper className={className}>
      {items.map((item, i) => (
        <Reveal key={keyOf(item, i)} as={Item} index={stagger ? i : 0} enabled={stagger} trigger="mount">
          {children(item, i)}
        </Reveal>
      ))}
    </Wrapper>
  );
}
export const StaggerGroup = AnimatedList;
export default AnimatedList;
