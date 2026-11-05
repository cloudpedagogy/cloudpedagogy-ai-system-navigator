import type { SystemProfile } from '../storage/types';
import { renderSystemProfileForm } from './SystemProfileForm';

export function renderStepStart(
  container: HTMLElement,
  onStart: () => void,
  profile: SystemProfile = {},
  onProfileChange?: (updated: SystemProfile) => void,
  onOpenSaved?: () => void
) {
  container.innerHTML = `
    <div class="step-header">
      <h2 class="step-title" tabindex="-1">Design your AI-supported system</h2>
      <p class="step-description">This tool will guide you through a structured decision journey and recommend appropriate tools to ensure your AI systems are governed, transparent, and effective.</p>
    </div>

    <div id="step-start-profile-container"></div>

    <div class="button-group">
      <button class="btn btn-primary" id="start-btn" type="button">Start</button>
      ${onOpenSaved ? `<button class="btn btn-secondary" id="open-saved-btn" type="button">View Saved Assessments</button>` : ''}
    </div>
  `;

  const profileContainer = container.querySelector<HTMLElement>('#step-start-profile-container');
  if (profileContainer && onProfileChange) {
    renderSystemProfileForm(profileContainer, profile, onProfileChange);
  }

  container.querySelector('#start-btn')?.addEventListener('click', onStart);
  if (onOpenSaved) {
    container.querySelector('#open-saved-btn')?.addEventListener('click', onOpenSaved);
  }
}
