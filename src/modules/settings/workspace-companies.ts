import { listProducts } from "@/modules/products/service";
import {
  getCompanyProfile,
  listCompanyProfiles,
  renameCompanyInternalName,
  runCompanyProfileTransaction,
  saveIncompleteCompanyProfile,
  setLastUsedCompany,
  setCompanyActive,
  setDefaultCompany,
  type CompanyProfileRow,
} from "./company-service";

export type ProductRow = {
  id: string;
  code: string;
  [key: string]: unknown;
};

export function isCompanyComplete(company:CompanyProfileRow){
  return Boolean(company.company.trim()&&company.address.trim()&&company.phone.trim());
}

export function ensureWorkspaceCompanies(){
  return runCompanyProfileTransaction(()=>{
    const profiles=listCompanyProfiles(true);
    let viwan=profiles.find((company)=>company.internal_name==="维万"&&company.active)
      ??profiles.find((company)=>company.internal_name==="维万");
    if(viwan&&!viwan.active){
      setCompanyActive(viwan.id,true);
      viwan=getCompanyProfile(viwan.id)!;
    }
    if(!viwan){
      const candidates=profiles.filter((company)=>company.internal_name!=="Panvetor"&&company.active);
      const legacy=candidates.find((company)=>company.is_default)??candidates[0];
      const id=legacy
        ? renameCompanyInternalName(legacy.id,"维万")
        : saveIncompleteCompanyProfile({internalName:"维万",company:"维万"});
      viwan=getCompanyProfile(id)!;
    }
    const currentProfiles=listCompanyProfiles(true);
    let panvetor=currentProfiles.find((company)=>company.internal_name==="Panvetor"&&company.active)
      ??currentProfiles.find((company)=>company.internal_name==="Panvetor");
    if(panvetor&&!panvetor.active){
      setCompanyActive(panvetor.id,true);
      panvetor=getCompanyProfile(panvetor.id)!;
    }
    if(!panvetor){
      const id=saveIncompleteCompanyProfile({internalName:"Panvetor",company:"Panvetor"});
      panvetor=getCompanyProfile(id)!;
    }
    setDefaultCompany(viwan.id);
    return{viwanId:viwan.id,panvetorId:panvetor.id};
  });
}

export function listWorkspaceProducts(_companyId:string){
  return listProducts() as ProductRow[];
}

export function selectWorkspaceCompany(companyId:string){
  setLastUsedCompany(companyId);
}
