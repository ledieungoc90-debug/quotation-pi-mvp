// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { DocumentEditor } from "@/components/document/document-editor";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const panvetor = {
  company: { id:"panvetor", company:"Panvetor", address:"", contact:"", phone:"", email:"", logo_key:null },
  payments: [], banks: [], defaultPaymentId:null, defaultBankId:null,
};
afterEach(cleanup);

it("uses EXW for a new document and preserves an existing trade term", () => {
  const { unmount } = render(
    <DocumentEditor products={[]} settings={{}} companyBundles={[panvetor]} customers={[]} />,
  );
  expect((screen.getByLabelText("贸易条款") as HTMLInputElement).value).toBe("EXW");
  unmount();

  render(
    <DocumentEditor
      products={[]}
      settings={{}}
      companyBundles={[panvetor]}
      customers={[]}
      initial={{ tradeTerm: "FOB" }}
    />,
  );
  expect((screen.getByLabelText("贸易条款") as HTMLInputElement).value).toBe("FOB");
});

it("orders the customer-first sections and keeps the customer navigation anchor", () => {
  render(<DocumentEditor products={[]} settings={{}} companyBundles={[panvetor]} customers={[]} />);
  const headings=screen.getAllByRole("heading",{level:2}).map((heading)=>heading.textContent);
  expect(headings.slice(0,3)).toEqual(["1 客户资料","2 客户需要的产品","付款与运输条款"]);
  expect(screen.getByRole("region",{name:"1 客户资料"}).getAttribute("id")).toBe("customer");
  expect(screen.getByText("报价单实时预览")).toBeTruthy();
});

it("updates the live preview while customer data changes", () => {
  render(<DocumentEditor products={[]} settings={{}} companyBundles={[panvetor]} customers={[]} />);
  fireEvent.change(screen.getByLabelText("客户公司"),{target:{value:"Acme Buyer"}});
  expect(screen.getByText((_,node)=>node?.tagName==="P"&&node.textContent?.includes("To Buyer: Acme Buyer")===true)).toBeTruthy();
});

it("allows an incomplete Panvetor draft but disables formal PI generation", () => {
  render(<DocumentEditor products={[]} settings={{}} companyBundles={[panvetor]} customers={[]} initial={{type:"PI"}} />);
  expect(screen.getByText("PI 实时预览")).toBeTruthy();
  expect(screen.getByText("公司资料待完善")).toBeTruthy();
  expect((screen.getByRole("button",{name:"保存草稿"}) as HTMLButtonElement).disabled).toBe(false);
  expect((screen.getByRole("button",{name:"生成正式 PI"}) as HTMLButtonElement).disabled).toBe(true);
});

it("does not show PI formal-generation state for a quotation",()=>{
  render(<DocumentEditor products={[]} settings={{}} companyBundles={[panvetor]} customers={[]} />);
  expect(screen.queryByRole("button",{name:"生成正式 PI"})).toBeNull();
  expect(screen.queryByText("公司资料待完善")).toBeNull();
});
