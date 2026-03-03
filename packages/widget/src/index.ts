/**
 * RightsKit Widget — GDPR/CCPA rights request embed
 * Vanilla JS, <3KB gzipped target
 * Supports: Access / Export / Delete requests
 */

export interface RightsKitConfig {
  workspaceId: string;
  apiUrl?: string;
  theme?: 'light' | 'dark';
  position?: 'bottom-right' | 'bottom-left';
}

export function initRightsKit(config: RightsKitConfig): void {
  // TODO: Implement in Sprint 1.4
  console.log('RightsKit widget initializing...', config.workspaceId);
}
