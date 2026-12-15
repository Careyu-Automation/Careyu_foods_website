import { Success } from "@/components/checkout/success";

export const metadata = { title: "Order confirmed" };

export default async function Page({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams;
  return <Success order={order ?? ""} />;
}
