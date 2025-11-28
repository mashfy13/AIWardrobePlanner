namespace WardrobePlanner.API.DTOs;

public class ItemDto
{
    public int Id { get; set; }
    public string ImagePath { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public List<string> Colors { get; set; } = new();
    public List<string> Seasons { get; set; } = new();
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateItemDto
{
    public string Category { get; set; } = string.Empty;
    public List<string> Colors { get; set; } = new();
    public List<string> Seasons { get; set; } = new();
    public string? Notes { get; set; }
}

public class UpdateItemDto
{
    public string Category { get; set; } = string.Empty;
    public List<string> Colors { get; set; } = new();
    public List<string> Seasons { get; set; } = new();
    public string? Notes { get; set; }
}

