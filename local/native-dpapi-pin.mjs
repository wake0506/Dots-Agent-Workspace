// Deliberate fail-closed pre-build pin. Set binarySha256 ONLY from reviewed
// exact deterministic build and actual Windows load/DPAPI interop evidence.
export const nativeDpapiPin=Object.freeze({platform:'win32',arch:'x64',electron:'45.8.3',nodeApi:8,sourceSha256:'d082f098773842cb1893acb1d9da472cc2f8a4b8d49f400cde632ccdc96077f5',binarySha256:'cdec7974263aa6b0bf66d942dd0fcea01aa4d13d4fcd388c35bb49a8ea127dc5'});
