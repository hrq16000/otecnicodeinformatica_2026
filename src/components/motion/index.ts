/**
 * Primitivas de motion e estado do portal.
 *
 * Ponto de entrada único: qualquer tela nova deve consumir estes
 * componentes em vez de reimplementar animações/loaders locais.
 */
export { FadeIn, Reveal, type FadeInProps, type RevealProps } from "./FadeIn";
export { Collapse } from "./Collapse";
export { Presence } from "./Presence";
export { LoadingButton } from "./LoadingButton";
export { AsyncContent } from "./AsyncContent";
export { Progress as MotionProgress } from "./Progress";
export { AnimatedList, StaggerGroup, type AnimatedListProps, type StaggerGroupProps } from "./AnimatedList";
export { ScrollScene, TiltCard, type ScrollSceneProps, type TiltCardProps } from "./DecorativeFrame";
export { RouteTransition, type RouteTransitionProps } from "./RouteTransition";
export { MotionProvider, useMotionPolicy, useReducedMotion, type MotionPolicy } from "@/components/MotionProvider";
export { motion, durationFor, staggerDelay, type MotionDuration } from "@/lib/motion";
export {
  SkeletonCard,
  SkeletonText,
  SkeletonGrid,
  SkeletonHero,
  SkeletonTable,
  SkeletonPage,
  SkeletonForm,
  SkeletonMetrics,
  SkeletonChart,
  // Aliases nomeados conforme o Motion System Global.
  SkeletonPage as PageSkeleton,
  SkeletonCard as CardSkeleton,
  SkeletonTable as TableSkeleton,
} from "@/components/Skeleton";

