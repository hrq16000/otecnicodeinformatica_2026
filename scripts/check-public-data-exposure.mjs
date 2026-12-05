#!/usr/bin/env node
// Named gate kept for the existing npm/CI contract.
import { runPublicDataGate } from "./lib/security-public-data.mjs";
process.exitCode = (await runPublicDataGate()) ? 0 : 1;
