namespace WardrobePlanner.API.Models;

public class Outfit
{
    public int Id { get; set; }
    public string ItemIds { get; set; } = "[]"; // JSON array of integers
    public string? Name { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

