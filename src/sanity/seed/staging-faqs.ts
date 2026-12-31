export const stagingBlogFaqPatchId = "seed-blog-faqs";

export const stagingBlogFaqIntro =
  "What to check before you collect your rental and head out.";

export function stagingBlogFaqs() {
  return [
    {
      _type: "blogFaq" as const,
      _key: "documents",
      question: "What documents should I bring to collect a rental car?",
      answer:
        "Ask the rental provider which documents they accept before pickup. Check whether you'll need a passport or national ID, a valid driving licence, an International Driving Permit, or a card in the main driver's name.",
    },
    {
      _type: "blogFaq" as const,
      _key: "deposit",
      question: "What should I check before paying a deposit?",
      answer:
        "Confirm the deposit amount, which card they will hold, and when the hold is released after return. Ask what is excluded from cover so a cheap daily rate does not become an expensive excess.",
    },
    {
      _type: "blogFaq" as const,
      _key: "cross-border",
      question: "Can I take a rental car outside the pickup city?",
      answer:
        "Check the rental agreement for mileage limits, cross-border rules, and any extra fees before you leave. Some providers need notice, a different insurance add-on, or a written route.",
    },
    {
      _type: "blogFaq" as const,
      _key: "pickup-photos",
      question: "What should I photograph at pickup?",
      answer:
        "Photograph the car and any existing marks, the fuel level, the mileage, and the rental agreement. Keep those photos until the deposit is released.",
    },
  ];
}
