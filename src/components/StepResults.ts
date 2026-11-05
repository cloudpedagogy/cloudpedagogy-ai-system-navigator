import type { Tool } from '../data/tools';
import type { Pathway, PathwayRecommendation, TailoredTool } from '../data/pathways';
import { recommendPathway } from '../data/pathways';
import type { SystemProfile } from '../storage/types';
import { escapeHtml } from '../storage/validation';

export interface StepResultsOptions {
  profile?: SystemProfile;
  isVolatile?: boolean;
  onReset?: () => void;
  onExportMarkdown?: () => void;
  onExportJson?: () => void;
  onSaveAssessment?: () => void;
}

export function renderStepResults(
  container: HTMLElement, 
  recommendationOrPathway: PathwayRecommendation | Pathway, 
  pathwayToolsOrResetOrOptions?: Tool[] | (() => void) | StepResultsOptions,
  onResetOrExport?: () => void,
  onExportHandler?: () => void,
  options?: StepResultsOptions
) {
  let recommendation: PathwayRecommendation;
  let onReset: () => void;
  let onExportMarkdown: () => void;
  let onExportJson: (() => void) | undefined;
  let onSaveAssessment: (() => void) | undefined;
  let profile: SystemProfile | undefined;

  if (typeof pathwayToolsOrResetOrOptions === 'object' && !Array.isArray(pathwayToolsOrResetOrOptions) && pathwayToolsOrResetOrOptions !== null) {
    // Options object passed as 3rd parameter
    recommendation = recommendationOrPathway as PathwayRecommendation;
    profile = pathwayToolsOrResetOrOptions.profile;
    onReset = pathwayToolsOrResetOrOptions.onReset || (() => {});
    onExportMarkdown = pathwayToolsOrResetOrOptions.onExportMarkdown || (() => {});
    onExportJson = pathwayToolsOrResetOrOptions.onExportJson;
    onSaveAssessment = pathwayToolsOrResetOrOptions.onSaveAssessment;
  } else if ('recommendedTools' in recommendationOrPathway) {
    recommendation = recommendationOrPathway;
    onReset = pathwayToolsOrResetOrOptions as () => void;
    onExportMarkdown = onResetOrExport as () => void;
    if (options) {
      profile = options.profile;
      onExportJson = options.onExportJson;
      onSaveAssessment = options.onSaveAssessment;
    }
  } else {
    // Legacy signature compatibility
    const pathway = recommendationOrPathway;
    onReset = onResetOrExport as () => void;
    onExportMarkdown = onExportHandler as () => void;
    const context = pathway.triggers.context[0] || 'general';
    const stage = pathway.triggers.stage[0] || 'exploring';
    const outputs = pathway.triggers.output || [];
    recommendation = recommendPathway(context, stage, outputs);
    if (options) {
      profile = options.profile;
      onExportJson = options.onExportJson;
      onSaveAssessment = options.onSaveAssessment;
    }
  }

  const { pathway, recommendedTools, optionalTools } = recommendation;
  const hasProfileData = profile && (profile.systemName || profile.department || profile.responsibleRole || (profile.indicativeRisk && profile.indicativeRisk !== 'unassigned') || profile.description);

  container.innerHTML = `
    <div class="step-header">
      <h2 class="step-title" tabindex="-1">Recommended Pathway</h2>
      <div class="pathway-summary">
        <div class="pathway-name">${escapeHtml(pathway.name)}</div>
        <p class="step-description">${escapeHtml(pathway.explanation)}</p>
        <div class="selection-tags">
          <span class="selection-pill"><strong>Context:</strong> ${escapeHtml(recommendation.context)}</span>
          <span class="selection-pill"><strong>Stage:</strong> ${escapeHtml(recommendation.stage)}</span>
          <span class="selection-pill"><strong>Outputs:</strong> ${escapeHtml(recommendation.outputs.join(', ') || 'None selected')}</span>
        </div>

        ${hasProfileData ? `
          <div class="profile-summary-card">
            <div class="profile-summary-header">
              <div class="profile-summary-title">
                <span class="profile-label">System Profile:</span>
                <strong>${escapeHtml(profile?.systemName || 'Unspecified System')}</strong>
              </div>
              ${profile?.indicativeRisk && profile.indicativeRisk !== 'unassigned' ? `
                <span class="risk-badge risk-${escapeHtml(profile.indicativeRisk)}">${escapeHtml(profile.indicativeRisk.toUpperCase())} RISK*</span>
              ` : ''}
            </div>
            <div class="profile-summary-details">
              ${profile?.department ? `<span class="profile-pill"><strong>Department:</strong> ${escapeHtml(profile.department)}</span>` : ''}
              ${profile?.responsibleRole ? `<span class="profile-pill"><strong>Role:</strong> ${escapeHtml(profile.responsibleRole)}</span>` : ''}
            </div>
            ${profile?.description ? `<p class="profile-summary-desc">${escapeHtml(profile.description)}</p>` : ''}
            <div class="profile-risk-note">* Indicative classification only; not a formal legal or regulatory determination.</div>
          </div>
        ` : ''}
      </div>
    </div>

    <div class="stage-guidance-card">
      <div class="stage-guidance-title">Stage-Aware Guidance (${escapeHtml(recommendation.stage)})</div>
      <p class="stage-guidance-text">${escapeHtml(recommendation.stageGuidance)}</p>
    </div>

    ${recommendation.outputGuidance && recommendation.outputGuidance.length > 0 ? `
      <div class="output-guidance-card">
        <div class="output-guidance-title">Deliverable Guidance & Tailoring Notes</div>
        <ul class="output-guidance-list">
          ${recommendation.outputGuidance.map(g => `<li class="output-guidance-item">${escapeHtml(g)}</li>`).join('')}
        </ul>
      </div>
    ` : ''}

    <div class="section-title">
      <h3>Recommended Activities & Tools</h3>
      <p class="section-desc">Tailored to your context, current lifecycle stage, and desired outputs.</p>
    </div>
    
    <div class="tool-list">
      ${recommendedTools.map((item: TailoredTool) => {
        const { tool, role, rationale } = item;
        const roleLabel = role.replace('-step', '').replace('-', ' ');
        const roleClass = role.includes('mandatory') 
          ? 'role-mandatory' 
          : role.includes('tailored') 
            ? 'role-tailored' 
            : 'role-core';

        return `
          <div class="tool-item">
            <div class="layer-badge layer-${tool.layer}-badge">Layer ${tool.layer}</div>
            <div class="tool-content">
              <div class="tool-header">
                <div class="tool-title-group">
                  <div class="tool-title">${escapeHtml(tool.name)}</div>
                  <span class="role-badge ${roleClass}">${escapeHtml(roleLabel)}</span>
                </div>
                ${tool.launchUrl !== '#' ? `
                  <a href="${tool.launchUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.85rem;">Launch tool</a>
                ` : `
                  <span class="tool-status-badge">Specification / In Development</span>
                `}
              </div>
              <div class="tool-rationale">${escapeHtml(rationale)}</div>
              <div class="tool-outputs">
                <div class="output-label">Expected Outputs</div>
                <div class="output-tags">
                  ${tool.outputs.map(o => `<span class="output-tag">${escapeHtml(o)}</span>`).join('')}
                </div>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </div>

    <div class="workspace-card">
      <div class="workspace-badge">Active Operational Environment</div>
      <div class="workspace-content">
        <div class="workspace-header">
          <div class="workspace-title-group">
            <h3 class="workspace-title">AI Assurance & Review Workspace</h3>
            <div class="workspace-subtitle">Ecosystem Hub</div>
          </div>
          <a href="http://cloudpedagogy-ai-assurance-review-system.s3-website.eu-west-2.amazonaws.com/" 
             target="_blank" 
             rel="noopener noreferrer" 
             class="btn btn-primary workspace-btn">
            Launch workspace &nearrow;
          </a>
        </div>
        <p class="workspace-description">
          Seamlessly transition from strategic design to active system oversight. Use this unified human-in-the-loop operational environment to audit AI outputs, log evidence, assess governance fragility, and perform continuous risk evaluations tailored to your pathway.
        </p>
        <div class="workspace-capabilities">
          <div class="workspace-caps-label">Key Workspace Capabilities</div>
          <div class="output-tags">
            <span class="output-tag">AI Output Review</span>
            <span class="output-tag">Evidence & Grounding</span>
            <span class="output-tag">Fragility Analysis</span>
            <span class="output-tag">Operational Risk Evaluation</span>
          </div>
        </div>
      </div>
    </div>

    ${optionalTools.length > 0 ? `
      <div class="optional-pathway-section">
        <h3 class="optional-pathway-title">Optional: Supporting Governance & Evidence Activities</h3>
        <p class="optional-pathway-desc">These complementary tools deepen governance oversight, institutional evidence, or post-deployment monitoring as your system matures.</p>
        
        <div class="optional-pathway">
          <div class="tool-list">
            ${optionalTools.map((item: TailoredTool) => {
              const { tool, rationale } = item;
              return `
                <div class="tool-item">
                  <div class="layer-badge layer-${tool.layer}-badge">Layer ${tool.layer}</div>
                  <div class="tool-content">
                    <div class="tool-header">
                      <div class="tool-title-group">
                        <div class="tool-title">${escapeHtml(tool.name)}</div>
                        <span class="role-badge role-supporting">Supporting</span>
                      </div>
                      ${tool.launchUrl !== '#' ? `
                        <a href="${tool.launchUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.85rem;">Launch tool</a>
                      ` : `
                        <span class="tool-status-badge">Specification / In Development</span>
                      `}
                    </div>
                    <div class="tool-rationale">${escapeHtml(rationale)}</div>
                    <div class="tool-outputs">
                      <div class="output-label">Expected Outputs</div>
                      <div class="output-tags">
                        ${tool.outputs.map(o => `<span class="output-tag">${escapeHtml(o)}</span>`).join('')}
                      </div>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    ` : ''}

    <div class="advisory-notice">
      <strong>Advisory Notice:</strong>
      ${escapeHtml(recommendation.disclaimer)}
    </div>

    <div class="button-group" style="margin-top: 3rem; flex-wrap: wrap; gap: 0.75rem;">
      <button class="btn btn-secondary" id="reset-btn" type="button">Start Over</button>
      <button class="btn btn-secondary" id="save-assessment-btn" type="button">Save Assessment</button>
      <button class="btn btn-secondary" id="export-json-btn" type="button">Export JSON</button>
      <button class="btn btn-primary" id="export-btn" type="button">Export pathway</button>
    </div>
    <div id="save-feedback-msg" class="save-feedback-msg" role="status" aria-live="polite"></div>
  `;

  container.querySelector('#reset-btn')?.addEventListener('click', onReset);
  container.querySelector('#export-btn')?.addEventListener('click', onExportMarkdown);

  const saveBtn = container.querySelector<HTMLButtonElement>('#save-assessment-btn');
  const feedbackMsg = container.querySelector<HTMLElement>('#save-feedback-msg');

  const isVolatileStorage = Boolean(
    options?.isVolatile || 
    (typeof pathwayToolsOrResetOrOptions === 'object' && !Array.isArray(pathwayToolsOrResetOrOptions) && (pathwayToolsOrResetOrOptions as StepResultsOptions)?.isVolatile)
  );

  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      if (onSaveAssessment) {
        onSaveAssessment();
        if (feedbackMsg) {
          if (isVolatileStorage) {
            feedbackMsg.textContent = '⚠ Saved to temporary session memory (export JSON before closing)';
            feedbackMsg.className = 'save-feedback-msg text-warning';
          } else {
            feedbackMsg.textContent = '✓ Assessment saved to browser history';
            feedbackMsg.className = 'save-feedback-msg text-success';
          }
        }
      }
    });
  }

  const exportJsonBtn = container.querySelector<HTMLButtonElement>('#export-json-btn');
  if (exportJsonBtn && onExportJson) {
    exportJsonBtn.addEventListener('click', onExportJson);
  }
}
