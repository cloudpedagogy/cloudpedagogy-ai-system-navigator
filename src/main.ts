import './styles.css';
import { App } from './app';

window.addEventListener('DOMContentLoaded', () => {
  const app = new App('app');
  app.init();
});
