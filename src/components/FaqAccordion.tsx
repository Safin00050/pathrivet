"use client";

import { useState } from "react";

const FAQS = [
  {
    q: "What is BGP and RPKI in simple words?",
    a: "BGP is the internet’s address book. Networks announce which IP blocks they can deliver. RPKI is a security check that asks whether the announcing network is actually allowed to originate that block. Pathrivet reads both answers from the live public view.",
  },
  {
    q: "Why do I need Primus zkTLS instead of taking a screenshot?",
    a: "A screenshot can be edited in seconds, and routing tables change every minute. Primus zkTLS records the HTTPS answer itself, so a later reader can check that the receipt matches what the server returned, not a cropped image.",
  },
  {
    q: "Do I need a crypto wallet, ETH, or gas fees to use Pathrivet?",
    a: "No. Lookups, receipts, and verification run on ordinary HTTPS. A wallet on the Account page is optional and only labels this browser. There are no gas fees and no blockchain transaction.",
  },
  {
    q: "What happens if someone edits one character in a receipt?",
    a: "The verifier rejects it. Pathrivet signs the receipt with HMAC-SHA256. Changing a single character breaks that signature, so /verify reports the receipt as invalid.",
  },
  {
    q: "Why does the header say “Built for Primus” right now?",
    a: "Primus signing turns on only when both Primus application credentials are configured. Until then the site still reads live RIPEstat data and issues HMAC receipts. When both keys are present, the badge switches to Live on Primus.",
  },
  {
    q: "Can I verify any IPv4 or IPv6 address?",
    a: "Yes. Enter a single IPv4 or IPv6 address, or a CIDR prefix such as 1.1.1.0/24. Pathrivet resolves the covering prefix, then runs the checks you selected.",
  },
];

export function FaqAccordion() {
  const [open, setOpen] = useState(0);

  return (
    <div className="faq-list">
      {FAQS.map((item, index) => {
        const expanded = open === index;
        return (
          <div key={item.q} className={expanded ? "faq-item open" : "faq-item"}>
            <button
              type="button"
              className="faq-trigger"
              aria-expanded={expanded}
              onClick={() => setOpen(expanded ? -1 : index)}
            >
              <span>{item.q}</span>
              <span className="faq-icon" aria-hidden="true">
                {expanded ? <span className="faq-minus" /> : "+"}
              </span>
            </button>
            {expanded ? <p className="faq-answer">{item.a}</p> : null}
          </div>
        );
      })}
    </div>
  );
}
