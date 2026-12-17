/**
 * The nemar-process v0.1.12 CUDA image reference for `COMPUTE_RUNTIME_IMAGE` tests and its `sha256:` digest.
 * `test/fixtures/nemar-recipe-version.json` records the v0.1.12 CPU image's print (frozen), and
 * `nemar-recipe-version-v0.1.14.json` the signed v0.1.14 CPU image's.
 */

export const CUDA_REF =
  "ghcr.io/nemarorg/nemar-python@sha256:07024ff88265a5d6433636c4bcb60d6023cba3754d83af27c222a141d7d696e3";

export const CUDA_DIGEST = CUDA_REF.slice(CUDA_REF.indexOf("@") + 1);
