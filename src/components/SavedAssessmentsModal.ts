import type { SavedAssessment } from '../storage/types';
import { storageService } from '../storage/storage';
import { escapeHtml } from '../storage/validation';

export interface SavedAssessmentsModalOptions {
  onClose: () => void;
  onReopen: (assessment: SavedAssessment) => void;
  onDuplicate: (assessment: SavedAssessment) => void;
  onImportSuccess: (assessment: SavedAssessment) => void;
}

export function renderSavedAssessmentsModal(
  container: HTMLElement,
  options: SavedAssessmentsModalOptions
) {
  const triggerElement = document.activeElement as HTMLElement | null;

  const modalEl = document.createElement('div');
  modalEl.className = 'modal-backdrop';
  modalEl.id = 'saved-assessments-modal';
  modalEl.setAttribute('role', 'dialog');
  modalEl.setAttribute('aria-modal', 'true');
  modalEl.setAttribute('aria-labelledby', 'modal-heading');

  const updateModalContent = (status?: { text: string; isSuccess: boolean }) => {
    const list = storageService.getSavedAssessments();
    const isVolatile = storageService.isVolatile();

    modalEl.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-header">
          <div class="modal-title-group">
            <h2 id="modal-heading" class="modal-title">Saved AI Assessments</h2>
            <span class="modal-subtitle">Stored locally in your current browser (${list.length})</span>
          </div>
          <button type="button" class="btn btn-secondary modal-close-btn" id="modal-close-btn" aria-label="Close dialog">&times;</button>
        </div>

        <div class="modal-body">
          <div class="modal-actions-bar">
            <div class="import-export-group">
              <label class="btn btn-secondary btn-sm" for="import-json-input" style="cursor: pointer;">
                ↑ Import JSON (Assessment or Backup)
              </label>
              <input type="file" id="import-json-input" accept=".json,application/json" style="display: none;" />
              
              <button type="button" id="backup-all-btn" class="btn btn-secondary btn-sm" ${list.length === 0 ? 'disabled' : ''}>
                ↓ Backup All (${list.length})
              </button>
            </div>
            <div id="import-status-msg" class="import-status-msg ${status ? (status.isSuccess ? 'text-success' : 'text-danger') : ''}" role="status" aria-live="polite">${status ? escapeHtml(status.text) : ''}</div>
          </div>

          ${isVolatile ? `
            <div class="storage-warning-box" role="alert">
              <strong>Volatile Session Memory:</strong> Browser storage is unavailable or quota is exceeded. Assessments saved during this session will be lost when you close or reload this window. Export your assessments as JSON to retain permanent copies.
            </div>
          ` : `
            <div class="storage-notice">
              <span class="storage-icon">ℹ</span>
              <div class="storage-notice-text">
                Local Browser Storage: Records are saved locally in your current browser session and will be lost if browser cache or history is cleared. Export key assessments as JSON or Markdown for long-term records.
              </div>
            </div>
          `}

          ${list.length === 0 ? `
            <div class="empty-state">
              <p class="empty-title">No saved assessments found</p>
              <p class="empty-desc">When you complete a governance pathway on Step 5, click <strong>Save Assessment</strong> to store it here for future review.</p>
            </div>
          ` : `
            <div class="saved-list">
              ${list.map(item => {
                const dateStr = new Date(item.createdAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });
                const risk = item.profile.indicativeRisk || 'unassigned';
                const riskBadgeClass = `risk-badge risk-${risk}`;

                return `
                  <div class="saved-card" data-id="${item.id}">
                    <div class="saved-card-header">
                      <div class="saved-title-area">
                        <h3 class="saved-system-title">${escapeHtml(item.profile.systemName || item.title)}</h3>
                        <div class="saved-meta">
                          <span class="meta-pathway">${escapeHtml(item.pathwayName)}</span>
                          <span class="meta-dot">&bull;</span>
                          <span class="meta-date">${dateStr}</span>
                          ${item.profile.department ? `<span class="meta-dot">&bull;</span><span class="meta-dept">${escapeHtml(item.profile.department)}</span>` : ''}
                        </div>
                      </div>
                      <div class="saved-badge-area">
                        <span class="${riskBadgeClass}">${escapeHtml(risk.toUpperCase())} RISK</span>
                      </div>
                    </div>

                    ${item.profile.description ? `
                      <p class="saved-desc">${escapeHtml(item.profile.description)}</p>
                    ` : ''}

                    <div class="saved-tags">
                      <span class="saved-tag"><strong>Context:</strong> ${escapeHtml(item.selections.context)}</span>
                      <span class="saved-tag"><strong>Stage:</strong> ${escapeHtml(item.selections.stage)}</span>
                      <span class="saved-tag"><strong>Outputs:</strong> ${item.selections.outputs.map(o => escapeHtml(o)).join(', ') || 'None'}</span>
                    </div>

                    <div class="saved-card-actions">
                      <div class="primary-card-actions">
                        <button type="button" class="btn btn-primary btn-sm btn-reopen" data-id="${item.id}">Reopen</button>
                        <button type="button" class="btn btn-secondary btn-sm btn-duplicate" data-id="${item.id}">Duplicate as Draft</button>
                        <button type="button" class="btn btn-secondary btn-sm btn-export-json" data-id="${item.id}">Export JSON</button>
                      </div>
                      <button type="button" class="btn btn-danger btn-sm btn-delete" data-id="${item.id}">Delete</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" id="modal-footer-close-btn">Close</button>
        </div>
      </div>
    `;

    // Bind event handlers
    modalEl.querySelector('#modal-close-btn')?.addEventListener('click', options.onClose);
    modalEl.querySelector('#modal-footer-close-btn')?.addEventListener('click', options.onClose);

    // Reopen buttons
    modalEl.querySelectorAll('.btn-reopen').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = (e.currentTarget as HTMLElement).dataset.id;
        const target = list.find(a => a.id === id);
        if (target) {
          options.onReopen(target);
          options.onClose();
        }
      });
    });

    // Duplicate buttons
    modalEl.querySelectorAll('.btn-duplicate').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = (e.currentTarget as HTMLElement).dataset.id;
        const target = list.find(a => a.id === id);
        if (target) {
          options.onDuplicate(target);
          options.onClose();
        }
      });
    });

    // Export JSON individual
    modalEl.querySelectorAll('.btn-export-json').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = (e.currentTarget as HTMLElement).dataset.id;
        const target = list.find(a => a.id === id);
        if (target) {
          const jsonStr = storageService.exportAssessmentAsJson(target);
          const blob = new Blob([jsonStr], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          const cleanName = (target.profile.systemName || target.pathwayId || 'assessment')
            .toLowerCase()
            .replace(/[^a-z0-9_-]/g, '-');
          a.download = `navigator-assessment-${cleanName}.json`;
          a.click();
          URL.revokeObjectURL(url);
        }
      });
    });

    // Delete buttons
    modalEl.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = (e.currentTarget as HTMLElement).dataset.id;
        const target = list.find(a => a.id === id);
        if (target) {
          const name = target.profile.systemName || target.title;
          const confirmed = window.confirm(`Are you sure you want to delete "${name}"? This cannot be undone.`);
          if (confirmed && id) {
            storageService.deleteAssessment(id);
            updateModalContent();
          }
        }
      });
    });

    // Backup All
    modalEl.querySelector('#backup-all-btn')?.addEventListener('click', () => {
      const backupStr = storageService.exportAllAssessmentsBackup();
      const blob = new Blob([backupStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cloudpedagogy-navigator-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    // Import file input
    const fileInput = modalEl.querySelector<HTMLInputElement>('#import-json-input');
    const statusMsg = modalEl.querySelector<HTMLElement>('#import-status-msg');

    fileInput?.addEventListener('change', async (e) => {
      const files = (e.target as HTMLInputElement).files;
      if (!files || files.length === 0) return;

      const file = files[0];
      if (statusMsg) {
        statusMsg.textContent = 'Reading file...';
        statusMsg.className = 'import-status-msg';
      }

      try {
        const text = await file.text();
        const importRes = storageService.importDocument(text);

        if (importRes.success) {
          const msg = importRes.type === 'backup-archive'
            ? `✓ Successfully restored ${importRes.importedCount} assessment${importRes.importedCount === 1 ? '' : 's'} from backup archive`
            : `✓ Successfully imported "${importRes.assessment?.title || 'assessment'}"`;
          
          if (importRes.assessment) {
            options.onImportSuccess(importRes.assessment);
          } else {
            const updatedList = storageService.getSavedAssessments();
            if (updatedList.length > 0) {
              options.onImportSuccess(updatedList[0]);
            }
          }
          updateModalContent({ text: msg, isSuccess: true });
        } else {
          updateModalContent({ text: `✗ Import failed: ${importRes.error || 'Invalid file format'}`, isSuccess: false });
        }
      } catch (err: unknown) {
        updateModalContent({ text: `✗ Failed to read file: ${err instanceof Error ? err.message : String(err)}`, isSuccess: false });
      }
      fileInput.value = '';
    });
  };

  updateModalContent();
  container.appendChild(modalEl);

  // Esc key closes modal
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      options.onClose();
    }
  };
  window.addEventListener('keydown', handleKeyDown);

  // Click backdrop dismiss
  const handleBackdropClick = (e: MouseEvent) => {
    if (e.target === modalEl) {
      options.onClose();
    }
  };
  modalEl.addEventListener('click', handleBackdropClick);

  // Focus trap / initial focus on close button
  modalEl.querySelector<HTMLElement>('#modal-close-btn')?.focus();

  // Return cleanup function
  return () => {
    window.removeEventListener('keydown', handleKeyDown);
    modalEl.removeEventListener('click', handleBackdropClick);
    modalEl.remove();
    triggerElement?.focus();
  };
}
