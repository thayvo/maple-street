type Rule = [string, RegExp, string | null, string, string];
const rules: Rule[] = [
  [
    "agreement",
    /\b(he|she|it|my dog) need water\b/gi,
    "$1 needs water",
    "Chủ ngữ ngôi ba số ít cần needs ở hiện tại đơn.",
    "She ___ water. (need)",
  ],
  [
    "plural",
    /\b(two|three|many) bottle\b(?!\s+[a-z])/gi,
    "$1 bottles",
    "Dùng danh từ số nhiều sau số lượng lớn hơn một.",
    "three ___ (bottle)",
  ],
  [
    "article",
    /\ba apple\b/gi,
    "an apple",
    "Dùng an trước âm nguyên âm.",
    "___ apple",
  ],
  [
    "uncountable",
    /\bsome waters\b/gi,
    "some water",
    "Khi xin nước uống cho chó, water chỉ chất lỏng, không đếm theo suất.",
    "Could I have some ___? (water)",
  ],
  [
    "preposition",
    /\b(an increase|a decrease) by (?=\d|\$)/gi,
    "$1 of ",
    "Sau danh từ chỉ mức tăng hoặc giảm dùng of trước lượng thay đổi.",
    "an increase ___ $10",
  ],
  [
    "modal",
    /\b(should|can|must|could|would) (reduce|use|take|help|make|increase)s\b/gi,
    "$1 $2",
    "Động từ chính sau động từ khuyết thiếu ở dạng nguyên thể.",
    "It should ___ pollution. (reduce)",
  ],
  [
    "tense",
    /\b(yesterday,? I) go to\b/gi,
    "$1 went to",
    "Yesterday thường diễn tả sự việc đã qua. Dùng went khi kể lại.",
    "Yesterday I ___ home. (go)",
  ],
  [
    "gerund",
    /\bat risk of sustain\b/gi,
    "at risk of sustaining",
    "Dùng V-ing sau giới từ of trong at risk of.",
    "at risk of ___ an injury (sustain)",
  ],
  [
    "infinitive",
    /\bwant to going\b/gi,
    "want to go",
    "Sau want to dùng động từ nguyên thể.",
    "I want to ___ home. (go)",
  ],
  [
    "word-form",
    /\bfinance burden\b/gi,
    "financial burden",
    "Dùng tính từ financial bổ nghĩa cho burden.",
    "a ___ burden (finance)",
  ],
  [
    "comparative",
    /\bmore easier\b/gi,
    "easier",
    "Easier đã là dạng so sánh hơn.",
    "Walking is ___ here. (easy)",
  ],
  [
    "relative",
    /\bpeople which live\b/gi,
    "people who live",
    "Dùng who khi nói về người.",
    "people ___ live nearby",
  ],
  [
    "fragment",
    /^because [^,;.!?]+[.]?$/gi,
    null,
    "Nếu viết câu độc lập, hãy kiểm tra mệnh đề chính. Câu trả lời ngắn có thể phù hợp trong hội thoại.",
    "Because it rained, ___.",
  ],
  [
    "collocation",
    /\b(do|did) a mistake\b/gi,
    "make a mistake",
    "Dùng make a mistake và chia make theo thì.",
    "I ___ a mistake yesterday.",
  ],
  [
    "chart-context",
    /\b(?:increased|rose|fell|decreased) to \d+(?:\.\d+)?(?: percent|%)/gi,
    null,
    "Bạn đang nói mức thay đổi, giá trị cuối hay tỷ lệ? Cần xem trục và đơn vị biểu đồ trước khi sửa.",
    "Giá trị ban đầu và cuối là bao nhiêu?",
  ],
];
export class GrammarEngine {
  inspect(original: string, context: "general" | "dog-water" = "general") {
    return rules.flatMap(([category, re, fix, explanation, followUp]) => {
      if (category === "uncountable" && context !== "dog-water") return [];
      return [...original.matchAll(re)].map((m) => {
        const start = m.index!,
          end = start + m[0].length;
        let replacement =
          fix === null
            ? null
            : fix.replace(/\$(\d+)/g, (_, n) => m[Number(n)] ?? "");
        if (category === "collocation" && /^did/i.test(m[0]))
          replacement = "made a mistake";
        if (replacement && /^[A-Z]/.test(m[0]))
          replacement = replacement[0].toUpperCase() + replacement.slice(1);
        return {
          category,
          start,
          end,
          original,
          suggestedCorrection:
            replacement === null
              ? null
              : original.slice(0, start) + replacement + original.slice(end),
          explanation,
          grammarRuleId: "grammar." + category,
          confidence: fix ? "pattern" : "clarify",
          followUp,
        };
      });
    });
  }
}
