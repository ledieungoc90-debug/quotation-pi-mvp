import { DocumentEditor } from "@/components/document/document-editor";
import { WorkspaceShell } from "@/components/workspace/workspace-shell";
import { searchCustomers } from "@/modules/customers/service";
import { listProducts } from "@/modules/products/service";
import { getCompanyPresetBundle } from "@/modules/settings/company-service";
import { getSettings } from "@/modules/settings/service";
import { loadWorkspaceCompanies } from "@/modules/settings/workspace-companies";

export const dynamic = "force-dynamic";

export default function Home() {
  const { companyIds, currentCompanyId } = loadWorkspaceCompanies();
  const companyBundles = companyIds.map(getCompanyPresetBundle);

  return (
    <WorkspaceShell companyBundles={companyBundles} currentCompanyId={currentCompanyId}>
      <DocumentEditor
        key={currentCompanyId}
        products={listProducts() as any}
        settings={getSettings() as any}
        companyBundles={companyBundles}
        preferredCompanyId={currentCompanyId}
        customers={searchCustomers("") as any}
      />
    </WorkspaceShell>
  );
}
