export type Mode = "beginner" | "practice" | "challenge";
export type Intent =
  | "water"
  | "introduce"
  | "directions"
  | "order"
  | "self"
  | "price"
  | "return"
  | "appointment"
  | "script";
export type Decision = ReturnType<typeof assess>;
export interface OptionalEvaluator {
  clarify(intent: Intent, text: string): Promise<Decision>;
}
export const clean = (s: string) =>
  s
    .normalize("NFC")
    .toLowerCase()
    .replaceAll("’", "'")
    .replace(/[,.!?“”"]/g, " ")
    .trim()
    .replace(/\s+/g, " ");
const conversational = (t: string) =>
  clean(t)
    .replace(/\b(i'm|i’m)\b/g, "i am")
    .replace(/\b(he|it|that)'s\b/g, "$1 is")
    .replace(/\b(they|we)'re\b/g, "$1 are")
    .replace(/\b(i|we)'ll\b/g, "$1 will")
    .replace(/\bfridge\b/g, "refrigerator")
    .replace(/\bplease\b/g, "")
    .trim()
    .replace(/ +/g, " ");
const patterns = {
  directions:
    /^(?:where is|how (?:do|can) i get to|could you direct me to) (?:the )?[a-z ]+$/,
  order:
    /^(?:i'd like|i would like|can i order|i'll have) (?:a |some |the )?[a-z ]+$/,
  self: /^(?:i am|i'm|my name is) [a-z]+(?: [a-z]+)?$/,
  price: /^(?:how much (?:is|are) .+|how much (?:does|do) .+ cost)$/,
  return: /^(?:i'd like to|can i|could i|i want to) (?:return|exchange) .+$/,
  appointment:
    /^(?:can i|could i|i'd like to) (?:book|schedule|make) an appointment(?: for .+)?$/,
};
const recipient = "(?:him|milo|my (?:dog|puppy|pup)|the dog)";
const liquid =
  "(?:(?:a )?(?:bowl|cup|glass|bottle) of |some |a little )?(?:fresh |clean )?waters?";
const request = new RegExp(
  "^(?:(?:(?:may|can|could) i (?:get|have|ask for)|i(?:'d| would) like|(?:can|could|would) you (?:give|bring|get|pour)|would you mind (?:giving|bringing|getting)|(?:give|bring)) (?:" +
    recipient +
    " )?" +
    liquid +
    "(?: for " +
    recipient +
    ")?)$",
);
const introduction =
  /^(?:(?:this is|he is|he's|meet|my dog is|my dog's name is|his name is|his name's|he's called|he is called|i named him|i call him|let me introduce you to|say hello to) milo|milo is my (?:dog|puppy|pup))$/;
export function assess(
  intent: Intent,
  text: string,
  mode: Mode = "practice",
  models: string[] = [],
  entity?: string,
) {
  const raw = clean(text);
  const clauses = text
    .split(/[.!;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const last = clauses.at(-1) ?? "";
  const phrase = clean(last).replace(
    /^(?:yes|yeah|sure|hi|hello|excuse me) /,
    "",
  );
  const body = phrase
    .replace(/\bplease\b/g, "")
    .trim()
    .replace(/ +/g, " ");
  const neg =
    /\b(?:not|no|never|instead|without|hate|refuse|cannot)\b|n't\b/.test(raw);
  const context = clauses.slice(0, -1).map(clean);
  const lack =
    /^(?:my dog|milo|he) (?:does not have|doesn't have|has no|hasn't got) (?:any )?water$/;
  const safe = context.every(
    (c) =>
      lack.test(c) ||
      /^(?:(?:milo|he|my dog) (?:is|looks) (?:very )?thirsty|hi|hello|excuse me|yes)$/.test(
        c,
      ),
  );
  const reference =
    context.some((c) => lack.test(c)) &&
    /^(?:could|would|can) you (?:give|bring|get) (?:him|milo) some$/.test(body);
  const short = body === "water" && /\bplease\b/.test(phrase);
  const recognized =
    intent === "water"
      ? safe && (request.test(body) || reference || short)
      : intent === "introduce"
        ? safe && introduction.test(body) && !last.includes("?")
        : intent === "script"
          ? models.some((a) => conversational(a) === conversational(text))
          : !neg &&
            patterns[intent].test(body) &&
            (!entity || (" " + body + " ").includes(" " + clean(entity) + " "));
  const grammar =
    recognized && intent === "water" && /\bsome waters\b/.test(body);
  const challenge = mode === "challenge" && short;
  const taskCompletion =
    recognized && (!grammar || mode === "beginner") && !challenge;
  const denied =
    !recognized &&
    (neg ||
      /^(?:who|what|is this|i read|water is|water pollution)\b/.test(raw));
  const feedback = grammar
    ? "Mình hiểu bạn muốn xin nước cho Milo. Trong tình huống này, dùng some water vì water không đếm được. Hãy thử nói lại."
    : challenge
      ? "Thử thách yêu cầu một câu xin nước đầy đủ."
      : taskCompletion
        ? "Bạn đã diễn đạt được ý cần nói."
        : denied
          ? "Câu này chưa thể hiện rõ mục tiêu giao tiếp. Hãy kiểm tra ý phủ định hoặc cách đặt câu."
          : "Mình chưa đủ căn cứ để đánh giá. Bạn có thể diễn đạt lại không?";
  return {
    communicationSuccess: recognized ? true : denied ? false : null,
    grammarAccuracy: grammar ? "issue" : "unchecked",
    vocabularyAccuracy: recognized ? "target-supported" : "unchecked",
    confidence: recognized ? "high" : denied ? "medium" : "low",
    taskCompletion,
    feedback,
  };
}
