export function renderStepStart(
  container: HTMLElement,
  onStart: () => void
) {
  container.innerHTML = `
    <div class="step-header">
      <h2 class="step-title" tabindex="-1">Design your AI-supported system</h2>
      <p class="step-description">This tool will guide you through a structured decision journey and recommend appropriate tools to ensure your AI systems are governed, transparent, and effective.</p>
    </div>
    <div class="button-group">
      <button class="btn btn-primary" id="start-btn" type="button">Start</button>
    </div>
  `;

  container.querySelector('#start-btn')?.addEventListener('click', onStart);
}
