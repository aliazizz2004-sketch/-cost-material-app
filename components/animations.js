/**
 * animations.js — Professional smooth animation library
 * Uses react-native-reanimated v2/v3 entering/exiting presets
 */
import {
  FadeIn,
  FadeOut,
  FadeInDown,
  FadeInUp,
  FadeOutDown,
  LinearTransition,
} from 'react-native-reanimated';

// ─── Page Transitions ─────────────────────────────────────────────────────────
// Silky smooth fade + subtle upward drift — feels native and professional
export const PageEnter = FadeInUp
  .duration(360)
  .springify()
  .damping(28)
  .stiffness(130);

export const PageExit = FadeOutDown
  .duration(220)
  .springify()
  .damping(30);

export const PageFadeIn = FadeIn
  .duration(300)
  .springify()
  .damping(22);

export const PageFadeOut = FadeOut.duration(200);

// ─── Modal Animations ─────────────────────────────────────────────────────────
export const ModalEnter = FadeInDown
  .duration(360)
  .springify()
  .damping(22)
  .stiffness(120);

export const ModalExit = FadeOutDown.duration(240);

export const ModalCenterEnter = FadeInUp
  .duration(320)
  .springify()
  .damping(20);

// ─── Content / Card Animations ────────────────────────────────────────────────
// Gentle fade + rise for list items — use .delay(index * 60) for stagger
export const CardEnter = FadeInUp
  .duration(400)
  .springify()
  .damping(22)
  .stiffness(120);

export const CardExit = FadeOut.duration(180);

export const HeroEnter = FadeInDown
  .duration(420)
  .springify()
  .damping(20)
  .stiffness(100);

// Result reveal
export const ResultReveal = FadeInUp
  .duration(380)
  .springify()
  .damping(18)
  .stiffness(110);

// ─── Layout Transition ─────────────────────────────────────────────────────────
export const SmoothLayout = LinearTransition.duration(280).springify();
