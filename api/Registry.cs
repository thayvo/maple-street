record Registry(HashSet<string> Original, HashSet<string> Pilot, Dictionary<string, string[][]> Keys)
{
    public static readonly Registry Data = Read();
    static Registry Read()
    {
        using var reader = new StreamReader(typeof(Registry).Assembly.GetManifestResourceStream("api.registry.json")!);
        return Store.Parse<Registry>(reader.ReadToEnd());
    }
    public static string Resolve(string word) => word.StartsWith("vocab.") ? word : "vocab." + word.Trim().ToLowerInvariant().Replace(' ', '-');
    public static bool Exists(string id) => id.StartsWith("vocab.") && (Data.Original.Contains(id[6..]) || Data.Pilot.Contains(id[6..]));
}
