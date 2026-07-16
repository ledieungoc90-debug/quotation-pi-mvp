import { DocumentEditor } from "@/components/document/document-editor";
import { WorkspaceShell } from "@/components/workspace/workspace-shell";
import { searchCustomers } from "@/modules/customers/service";
import { listProducts } from "@/modules/products/service";
import { getCompanyPresetBundle, getPreferredCompany } from "@/modules/settings/company-service";
import { getSettings } from "@/modules/settings/service";
import { ensureWorkspaceCompanies } from "@/modules/settings/workspace-companies";

export const dynamic = "force-dynamic";

export default function Home() {
  const { viwanId, panvetorId } = ensureWorkspaceCompanies();
  const companyBundles = [viwanId, panvetorId].map(getCompanyPresetBundle);
  const currentCompanyId = getPreferredCompany()?.id ?? viwanId;

  return (
    <WorkspaceShell companyBundles={companyBundles} currentCompanyId={currentCompanyId}>
      <DocumentEditor
        products={listProducts() as any}
        settings={getSettings() as any}
        companyBundles={companyBundles}
        preferredCompanyId={currentCompanyId}
        customers={searchCustomers("") as any}
      />
    </WorkspaceShell>
  );
}
