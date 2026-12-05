#!/usr/bin/env node
// Same audited invariants, no independent fail-open implementation.
import { runPublicDataGate } from "./lib/security-public-data.mjs";
process.exitCode = (await runPublicDataGate()) ? 0 : 1;
