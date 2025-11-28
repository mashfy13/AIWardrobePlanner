namespace WardrobePlanner.API.DTOs;

public class OutfitDto
{
    public int Id { get; set; }
    public List<int> ItemIds { get; set; } = new();
    public string? Name { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateOutfitDto
{
    public List<int> ItemIds { get; set; } = new();
    public string? Name { get; set; }
}

public class RecommendationRequestDto
{
    public string Weather { get; set; } = string.Empty; // hot, mild, cold
    public string Occasion { get; set; } = string.Empty; // work, date, casual
}

