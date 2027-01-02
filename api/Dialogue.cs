using System.Text.RegularExpressions;

// Practice mode in the approved intent.ts. Keep strict answer keys separate from speech.
static class Dialogue
{
    const string Recipient = @"(?:him|milo|my (?:dog|puppy|pup)|the dog)";
    const string Liquid = @"(?:(?:a )?(?:bowl|cup|glass|bottle) of |some |a little )?(?:fresh |clean )?waters?";
    const string Request = @"^(?:(?:may|can|could) i (?:get|have|ask for)|i(?:'d| would) like|(?:can|could|would) you (?:give|bring|get|pour)|would you mind (?:giving|bringing|getting)|give|bring) (?:" + Recipient + " )?" + Liquid + "(?: for " + Recipient + ")?$";
    const string Introduction = @"^(?:(?:this is|he is|he's|meet|my dog is|my dog's name is|his name is|his name's|he's called|he is called|i named him|i call him|let me introduce you to|say hello to) milo|milo is my (?:dog|puppy|pup))$";
    const string Lack = @"^(?:my dog|milo|he) (?:does not have|doesn't have|has no|hasn't got) (?:any )?water$";
    public static string Exact(string input) => Regex.Replace(input.Normalize().Trim().ToLowerInvariant(), @"\s+", " ");
    static string Clean(string text) => Exact(Regex.Replace(text.Replace('’', '\''), "[,.!?“”\\\"]", " "));
    static string Conversation(string text)
    {
        var t = Clean(text);
        t = Regex.Replace(t, @"\bi'm\b", "i am");
        t = Regex.Replace(t, @"\b(he|it|that)'s\b", "$1 is");
        t = Regex.Replace(t, @"\b(they|we)'re\b", "$1 are");
        t = Regex.Replace(t, @"\b(i|we)'ll\b", "$1 will");
        t = Regex.Replace(t, @"\bfridge\b", "refrigerator");
        return Exact(Regex.Replace(t, @"\bplease\b", ""));
    }
    internal static string Evaluate(string intent, string text, string[] models)
    {
        if (string.IsNullOrWhiteSpace(text)) return "retry-required";
        var clauses = Regex.Split(text, @"[.!;]+").Where(x => !string.IsNullOrWhiteSpace(x)).ToArray();
        string last = clauses.LastOrDefault() ?? "";
        var context = clauses.SkipLast(1).Select(Clean).ToArray();
        bool safe = context.All(c => Regex.IsMatch(c, Lack) || Regex.IsMatch(c, @"^(?:(?:milo|he|my dog) (?:is|looks) (?:very )?thirsty|hi|hello|excuse me|yes)$"));
        var phrase = Regex.Replace(Clean(last), @"^(?:yes|yeah|sure|hi|hello|excuse me) ", "");
        var body = Exact(Regex.Replace(phrase, @"\bplease\b", ""));
        bool recognized = intent switch
        {
            "water" => safe && (Regex.IsMatch(body, Request) || body == "water" && Regex.IsMatch(phrase, @"\bplease\b") ||
                context.Any(c => Regex.IsMatch(c, Lack)) && Regex.IsMatch(body, @"^(?:could|would|can) you (?:give|bring|get) (?:him|milo) some$")),
            "introduce" => safe && Regex.IsMatch(body, Introduction) && !last.Contains('?'),
            "script" => models.Any(a => Conversation(a) == Conversation(text)),
            _ => false
        };
        if (recognized) return intent == "water" && Regex.IsMatch(body, @"\bsome waters\b") ? "retry-required" : "correct-independently";
        return Regex.IsMatch(Clean(text), @"\b(?:not|no|never|instead|without|hate|refuse|cannot)\b|n't\b|^(?:who|what|is this|i read|water is|water pollution)\b")
            ? "retry-required" : "pending-evaluation";
    }
}
