import { ReceiptLoader } from "@/components/ReceiptLoader";

export const runtime = "nodejs";

export default async function ReceiptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ReceiptLoader id={id} />;
}
