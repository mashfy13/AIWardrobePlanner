namespace WardrobePlanner.API.Models;

public class Item
{
    public int Id { get; set; }
    public string ImagePath { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty; // top, bottom, outerwear, shoes, accessory
    public string Colors { get; set; } = "[]"; // JSON array of strings
    public string Seasons { get; set; } = "[]"; // JSON array of strings (spring, summer, fall, winter)
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

