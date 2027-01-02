// Current trusted identity provider. A different hosting provider must supply
// its own verified server-side principal resolver; the browser never chooses
// its identity or passes a provider credential to these methods.
import {FIXED_ROLES} from './reports.js';

export const workspaceProvider = Object.freeze({
 key:'local-loopback',
 identity:'trusted-host-principal',
 taskLedger:'owner-private-existing-ledger',
 externalPeerTransport:false
});

// Extraction only: do not weaken, substitute, or bypass caller-specific
// owner checks. Missing or mismatched config continues to fail closed.
export function resolveWorkspaceIdentity(req,env) {
 return {
  provider:workspaceProvider.key,
  owner:env.REPORTS_OWNER_USER_ID,
  sceneOwner:env.SCENE_OWNER_USER_ID,
  room:env.REPORTS_ROOM_KEY,
  identity:req?.headers.get('oai-authenticated-user-id')??null
 };
}

export function workspaceOwnerReady(env) {
 const {owner,sceneOwner,room}=resolveWorkspaceIdentity(null,env);
 return typeof sceneOwner==='string'&&sceneOwner.length>0&&sceneOwner===owner&&typeof room==='string'&&room.length>0;
}

// Existing deployment mapping remains compatible. Future deployments can
// supply owner-specific task-to-role configuration through server-side settings
// or verified stored assignments, not a role inferred from a title or prompt.
export function readConfiguredTaskRoles(env) {
 if(!env.REPORTS_TASK_ROLES_JSON)return {};
 const value=JSON.parse(env.REPORTS_TASK_ROLES_JSON);
 if(value===null||typeof value!=='object'||Array.isArray(value))throw Error('Invalid task role mapping');
 return value;
}

// Explicit legacy compatibility seam, imported instead of repeating
// private installation task IDs in new runtime modules.
export const legacyRoleAssignments=FIXED_ROLES;
