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
import UserIcon from './UserIcon.vue'
import AlipayIcon from './AlipayIcon.vue'
import WeixinIcon from './WeixinIcon.vue'
import CashIcon from './CashIcon.vue'
import CreditIcon from './CreditIcon.vue'
import InvestIncon from './InvestIcon.vue'
import TopUpIcon from './TopUpIcon.vue'
import PlusIcon from './PlusIcon.vue'
import ArrowUpIcon from './ArrowUpIcon.vue'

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
  arrowUp: ArrowUpIcon,
  user: UserIcon,
  alipay: AlipayIcon,
  weixin: WeixinIcon,
  cash: CashIcon,
  credit: CreditIcon,
  invest: InvestIncon,
  topUp: TopUpIcon,
  plus: PlusIcon,
} as const

// 导出图标类型
export type IconType = keyof typeof iconMap