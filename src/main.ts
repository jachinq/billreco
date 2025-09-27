import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import pinia from "./stores";
import "./css/index.css";
import clickOutsideDirective from "./directive/clickOutside";
import autoSelect from './directive/autoSelect'

const app = createApp(App);

app.use(router);
app.use(pinia);
app.directive('click-outside', clickOutsideDirective)
app.directive('auto-select', autoSelect)
app.mount("#app");
