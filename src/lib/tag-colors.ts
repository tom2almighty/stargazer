import type { TagColor } from '@/types/tag'

export interface TagColorClasses {
  bg: string
  badge: string
  dot: string
}

export const TAG_COLOR_CLASS: Record<TagColor, TagColorClasses> = {
  slate: {
    bg: 'bg-slate-500',
    badge:
      'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/30',
    dot: 'bg-slate-500',
  },
  gray: {
    bg: 'bg-gray-500',
    badge:
      'bg-gray-500/10 text-gray-700 dark:text-gray-300 border-gray-500/30',
    dot: 'bg-gray-500',
  },
  red: {
    bg: 'bg-red-500',
    badge: 'bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/30',
    dot: 'bg-red-500',
  },
  orange: {
    bg: 'bg-orange-500',
    badge:
      'bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/30',
    dot: 'bg-orange-500',
  },
  amber: {
    bg: 'bg-amber-500',
    badge:
      'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
    dot: 'bg-amber-500',
  },
  yellow: {
    bg: 'bg-yellow-500',
    badge:
      'bg-yellow-500/10 text-yellow-700 dark:text-yellow-300 border-yellow-500/30',
    dot: 'bg-yellow-500',
  },
  lime: {
    bg: 'bg-lime-500',
    badge:
      'bg-lime-500/10 text-lime-700 dark:text-lime-300 border-lime-500/30',
    dot: 'bg-lime-500',
  },
  green: {
    bg: 'bg-green-500',
    badge:
      'bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/30',
    dot: 'bg-green-500',
  },
  emerald: {
    bg: 'bg-emerald-500',
    badge:
      'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    dot: 'bg-emerald-500',
  },
  teal: {
    bg: 'bg-teal-500',
    badge:
      'bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/30',
    dot: 'bg-teal-500',
  },
  cyan: {
    bg: 'bg-cyan-500',
    badge:
      'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/30',
    dot: 'bg-cyan-500',
  },
  sky: {
    bg: 'bg-sky-500',
    badge: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30',
    dot: 'bg-sky-500',
  },
  blue: {
    bg: 'bg-blue-500',
    badge:
      'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30',
    dot: 'bg-blue-500',
  },
  indigo: {
    bg: 'bg-indigo-500',
    badge:
      'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
    dot: 'bg-indigo-500',
  },
  violet: {
    bg: 'bg-violet-500',
    badge:
      'bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/30',
    dot: 'bg-violet-500',
  },
  purple: {
    bg: 'bg-purple-500',
    badge:
      'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/30',
    dot: 'bg-purple-500',
  },
  fuchsia: {
    bg: 'bg-fuchsia-500',
    badge:
      'bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-500/30',
    dot: 'bg-fuchsia-500',
  },
  pink: {
    bg: 'bg-pink-500',
    badge:
      'bg-pink-500/10 text-pink-700 dark:text-pink-300 border-pink-500/30',
    dot: 'bg-pink-500',
  },
  rose: {
    bg: 'bg-rose-500',
    badge:
      'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30',
    dot: 'bg-rose-500',
  },
}
