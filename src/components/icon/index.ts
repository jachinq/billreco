import HomeIcon from './HomeIcon.vue'
import StatisticsIcon from './StatisticsIcon.vue'
import AssetsIcon from './AssetsIcon.vue'
import ProfileIcon from './ProfileIcon.vue'

export {
  HomeIcon,
  StatisticsIcon,
  AssetsIcon,
  ProfileIcon
}

// 图标映射对象，方便在模板中使用
export const iconMap = {
  home: HomeIcon,
  statistics: StatisticsIcon,
  assets: AssetsIcon,
  profile: ProfileIcon
} as const

// 导出图标类型
export type IconType = keyof typeof iconMap