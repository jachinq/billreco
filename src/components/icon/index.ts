import HomeIcon from './HomeIcon.vue'
import StatisticsIcon from './StatisticsIcon.vue'
import AssetsIcon from './AssetsIcon.vue'
import ProfileIcon from './ProfileIcon.vue'
import WarningIcon from './WarningIcon.vue'
import DangerIcon from './DangerIcon.vue'
import InfoIcon from './InfoIcon.vue'
import SuccessIcon from './SuccessIcon.vue'
import CheckIcon from './CheckIcon.vue'
import ComputerIcon from './ComputerIcon.vue'
import MoonIcon from './MoonIcon.vue'
import SunIcon from './SunIcon.vue'
import ArrowLeftIcon from './ArrowLeftIcon.vue'
import ArrowRightIcon from './ArrowRightIcon.vue'

export {
  HomeIcon,
  StatisticsIcon,
  AssetsIcon,
  ProfileIcon,
  WarningIcon,
  DangerIcon,
  InfoIcon,
  SuccessIcon,
  CheckIcon,
  ComputerIcon,
  MoonIcon,
  SunIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
}

// 图标映射对象，方便在模板中使用
export const iconMap = {
  home: HomeIcon,
  statistics: StatisticsIcon,
  assets: AssetsIcon,
  profile: ProfileIcon,
  warning: WarningIcon,
  danger: DangerIcon,
  info: InfoIcon,
  success: SuccessIcon,
  check: CheckIcon,
  computer: ComputerIcon,
  moon: MoonIcon,
  sun: SunIcon,
  arrowLeft: ArrowLeftIcon,
  arrowRight: ArrowRightIcon,
} as const

// 导出图标类型
export type IconType = keyof typeof iconMap