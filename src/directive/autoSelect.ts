// directives/autoSelect.ts
import { Directive, nextTick } from 'vue'

const autoSelectDirective: Directive = {
  mounted(el: HTMLInputElement) {
    nextTick(() => {
      el.focus()
      el.select()
    })
  }
}

export default autoSelectDirective