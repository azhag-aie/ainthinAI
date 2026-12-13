import type { ThinaiId } from '../../data/types';
import type { ThemeId } from '../../theme';

export interface SceneThemePalette {
  isDark: boolean;
  archivalWash: string;
  graphBackground: string;
  fogBase: string;
  washWeightMap: number;
  fogWeightMap: number;
  hemiSky: string;
  hemiGround: string;
  warmKey: string;
  coolRim: string;
  selection: string;
  pathNode: string;
  compassRing: string;
  oceanSurface: string;
  edgeActive: string;
  edgeUllurai: string;
  edgeIraicchi: string;
  edgeResonance: string;
  edgeLiteral: string;
  edgeMuted: string;
  edgePath: string;
  thinaiColors: Record<ThinaiId | 'puram', string>;
}

const LIGHT_THINAI_COLORS: Record<ThinaiId | 'puram', string> = {
  kurinji: '#264653',
  mullai: '#2F664A',
  marutam: '#A57222',
  neytal: '#24637F',
  palai: '#A84A28',
  puram: '#7A2E4D',
};

const DARK_THINAI_COLORS: Record<ThinaiId | 'puram', string> = {
  kurinji: '#5BA3B8',
  mullai: '#58B380',
  marutam: '#E2AC4B',
  neytal: '#58AEE0',
  palai: '#EA8C55',
  puram: '#D4749C',
};

const ABYSS_THINAI_COLORS: Record<ThinaiId | 'puram', string> = {
  kurinji: '#5EEAD4',
  mullai: '#4ADE80',
  marutam: '#FBBF24',
  neytal: '#38BDF8',
  palai: '#FB923C',
  puram: '#F472B6',
};

/**
 * Shared palette for the WebGL scene across all 4 themes so the 3D world
 * and DOM design tokens remain cohesive.
 */
export const SCENE_THEMES: Record<ThemeId, SceneThemePalette> = {
  light: {
    isDark: false,
    archivalWash: '#F1F5F9',
    graphBackground: '#F8FAFC',
    fogBase: '#E2E8F0',
    washWeightMap: 0.34,
    fogWeightMap: 0.3,
    hemiSky: '#D6E8F8',
    hemiGround: '#5A5248',
    warmKey: '#FFF2DC',
    coolRim: '#94B2CC',
    selection: '#9A3412',
    pathNode: '#C2410C',
    compassRing: '#94A3B8',
    oceanSurface: '#2F647D',
    edgeActive: '#9A3412',
    edgeUllurai: '#B45309',
    edgeIraicchi: '#166534',
    edgeResonance: '#0369A1',
    edgeLiteral: '#64748B',
    edgeMuted: '#CBD5E1',
    edgePath: '#B91C1C',
    thinaiColors: LIGHT_THINAI_COLORS,
  },
  paper: {
    isDark: false,
    archivalWash: '#EAE1D2',
    graphBackground: '#EFE9DC',
    fogBase: '#E4DACB',
    washWeightMap: 0.28,
    fogWeightMap: 0.25,
    hemiSky: '#C5DDF0',
    hemiGround: '#5A4E3B',
    warmKey: '#FFE5BC',
    coolRim: '#8FAEC2',
    selection: '#8C3B1F',
    pathNode: '#B54A28',
    compassRing: '#B5A895',
    oceanSurface: '#2F5C73',
    edgeActive: '#8C3B1F',
    edgeUllurai: '#B56B24',
    edgeIraicchi: '#2F664A',
    edgeResonance: '#24637F',
    edgeLiteral: '#8D8172',
    edgeMuted: '#DCD3C4',
    edgePath: '#9E2A2B',
    thinaiColors: LIGHT_THINAI_COLORS,
  },
  dark: {
    isDark: true,
    archivalWash: '#111318',
    graphBackground: '#13161D',
    fogBase: '#111318',
    washWeightMap: 0.68,
    fogWeightMap: 0.62,
    hemiSky: '#7A96B8',
    hemiGround: '#1E222B',
    warmKey: '#FFD6B0',
    coolRim: '#6B8CAE',
    selection: '#EA8C55',
    pathNode: '#F3A272',
    compassRing: '#475569',
    oceanSurface: '#1D3D52',
    edgeActive: '#EA8C55',
    edgeUllurai: '#F59E0B',
    edgeIraicchi: '#4ADE80',
    edgeResonance: '#38BDF8',
    edgeLiteral: '#64748B',
    edgeMuted: '#28303E',
    edgePath: '#F87171',
    thinaiColors: DARK_THINAI_COLORS,
  },
  abyss: {
    isDark: true,
    archivalWash: '#04070D',
    graphBackground: '#050911',
    fogBase: '#04070D',
    washWeightMap: 0.78,
    fogWeightMap: 0.74,
    hemiSky: '#4E7AA8',
    hemiGround: '#0C1220',
    warmKey: '#BAE6FD',
    coolRim: '#38BDF8',
    selection: '#38BDF8',
    pathNode: '#7DD3FC',
    compassRing: '#1E293B',
    oceanSurface: '#0F273B',
    edgeActive: '#38BDF8',
    edgeUllurai: '#FBBF24',
    edgeIraicchi: '#34D399',
    edgeResonance: '#818CF8',
    edgeLiteral: '#475569',
    edgeMuted: '#152033',
    edgePath: '#FB7185',
    thinaiColors: ABYSS_THINAI_COLORS,
  },
};

export function getSceneTheme(theme: ThemeId): SceneThemePalette {
  return SCENE_THEMES[theme];
}
