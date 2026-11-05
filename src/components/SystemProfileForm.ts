import type { SystemProfile, IndicativeRiskLevel } from '../storage/types';
import { escapeHtml } from '../storage/validation';

export function renderSystemProfileForm(
  container: HTMLElement,
  profile: SystemProfile,
  onChange: (updated: SystemProfile) => void
) {
  const currentRisk = (profile.indicativeRisk || 'unassigned').toLowerCase();

  container.innerHTML = `
    <div class="system-profile-card">
      <div class="profile-card-header">
        <h3 class="profile-card-title">AI System Profile <span class="optional-tag">(Optional)</span></h3>
        <p class="profile-card-desc">Optionally record details of the AI system you are designing or evaluating. All fields are optional.</p>
      </div>

      <div class="profile-form-grid">
        <div class="form-group">
          <label for="profile-system-name" class="form-label">System Name</label>
          <input 
            type="text" 
            id="profile-system-name" 
            name="systemName" 
            class="form-input" 
            placeholder="e.g. Automated Essay Feedback Assistant" 
            value="${escapeHtml(profile.systemName || '')}" 
            maxlength="120"
          />
        </div>

        <div class="form-group">
          <label for="profile-department" class="form-label">Department / Organisational Context</label>
          <input 
            type="text" 
            id="profile-department" 
            name="department" 
            class="form-input" 
            placeholder="e.g. Faculty of Humanities, Academic Registry" 
            value="${escapeHtml(profile.department || '')}" 
            maxlength="120"
          />
        </div>

        <div class="form-group">
          <label for="profile-responsible-role" class="form-label">Responsible Person or Role</label>
          <input 
            type="text" 
            id="profile-responsible-role" 
            name="responsibleRole" 
            class="form-input" 
            placeholder="e.g. Module Lead, Educational Technologist" 
            value="${escapeHtml(profile.responsibleRole || '')}" 
            maxlength="120"
          />
        </div>

        <div class="form-group">
          <label for="profile-indicative-risk" class="form-label">Indicative Risk Classification</label>
          <select id="profile-indicative-risk" name="indicativeRisk" class="form-select">
            <option value="unassigned" ${currentRisk === 'unassigned' ? 'selected' : ''}>Unassigned / Not Specified</option>
            <option value="minimal" ${currentRisk === 'minimal' ? 'selected' : ''}>Minimal Risk (Informational / Routine Admin)</option>
            <option value="low" ${currentRisk === 'low' ? 'selected' : ''}>Low Risk (Formative Drafting / Low Stake)</option>
            <option value="medium" ${currentRisk === 'medium' ? 'selected' : ''}>Medium Risk (Direct Learner Interaction / Sensitive)</option>
            <option value="high" ${currentRisk === 'high' ? 'selected' : ''}>High Risk (Summative Assessment / High Impact)</option>
          </select>
          <span class="risk-disclaimer-note">
            * User-supplied indicative classification only; not a formal legal or regulatory determination.
          </span>
        </div>

        <div class="form-group full-width">
          <label for="profile-description" class="form-label">System Purpose & Description</label>
          <textarea 
            id="profile-description" 
            name="description" 
            class="form-textarea" 
            rows="2" 
            placeholder="Briefly describe what this AI system does, who uses it, and how it interacts with students or staff..." 
            maxlength="1000"
          >${escapeHtml(profile.description || '')}</textarea>
        </div>
      </div>
    </div>
  `;

  const getProfileData = (): SystemProfile => ({
    systemName: (container.querySelector<HTMLInputElement>('#profile-system-name')?.value || '').trim(),
    department: (container.querySelector<HTMLInputElement>('#profile-department')?.value || '').trim(),
    responsibleRole: (container.querySelector<HTMLInputElement>('#profile-responsible-role')?.value || '').trim(),
    indicativeRisk: (container.querySelector<HTMLSelectElement>('#profile-indicative-risk')?.value as IndicativeRiskLevel) || 'unassigned',
    description: (container.querySelector<HTMLTextAreaElement>('#profile-description')?.value || '').trim(),
  });

  const inputs = container.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea');
  inputs.forEach(input => {
    input.addEventListener('input', () => {
      onChange(getProfileData());
    });
    input.addEventListener('change', () => {
      onChange(getProfileData());
    });
  });
}
