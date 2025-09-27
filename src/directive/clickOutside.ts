// directives/clickOutside.ts
import { DirectiveBinding, ObjectDirective } from 'vue'

type ClickOutsideHandler = (event: Event) => void

interface ClickOutsideDirectiveBinding extends DirectiveBinding {
  value: ClickOutsideHandler
}

const clickOutsideDirective: ObjectDirective<HTMLElement, ClickOutsideHandler> = {
  beforeMount(el: HTMLElement, binding: ClickOutsideDirectiveBinding) {
    el._clickOutsideHandler = (event: Event) => {
      // 检查点击是否发生在元素外部
      if (!(el === event.target || el.contains(event.target as Node))) {
        binding.value(event)
      }
    }
    
    // 使用捕获阶段确保在子元素之前触发
    document.addEventListener('click', el._clickOutsideHandler, true)
  },
  unmounted(el: HTMLElement) {
    if (el._clickOutsideHandler) {
      document.removeEventListener('click', el._clickOutsideHandler, true)
    }
  }
}

// 扩展 HTMLElement 类型声明
declare module 'vue' {
  interface ComponentCustomProperties {
    vClickOutside: typeof clickOutsideDirective
  }
}

declare global {
  interface HTMLElement {
    _clickOutsideHandler?: (event: Event) => void
  }
}

export default clickOutsideDirective