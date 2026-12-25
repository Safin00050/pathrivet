"use client";

export function ReceiptClientActions({
  path,
  json,
}: {
  path: string;
  json: string;
}) {
  async function copyLink() {
    await navigator.clipboard.writeText(`${window.location.origin}${path}`);
  }

  function downloadJson() {
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "pathrivet-receipt.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <button className="btn btn-ghost text-base font-semibold sm:text-lg" type="button" onClick={() => void copyLink()}>
        Copy Receipt Link
      </button>
      <button className="btn btn-ghost text-base font-semibold sm:text-lg" type="button" onClick={downloadJson}>
        Download JSON
      </button>
    </>
  );
}
