import { sqlite } from "../src/db/client";
import { ensureWorkspaceCompanies } from "../src/modules/settings/workspace-companies";
import { ensureInitialAdmin } from "../src/modules/auth/service";

async function main() {
  try {
    await ensureInitialAdmin({ name:process.env.INITIAL_ADMIN_NAME, email:process.env.INITIAL_ADMIN_EMAIL, password:process.env.INITIAL_ADMIN_PASSWORD });
    const result = ensureWorkspaceCompanies();
    console.log(`Workspace companies ready: ${result.viwanId}, ${result.panvetorId}`);
  } finally {
    sqlite.close();
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
