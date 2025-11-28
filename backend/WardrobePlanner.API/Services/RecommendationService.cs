using System.Text.Json;
using WardrobePlanner.API.Data;
using WardrobePlanner.API.DTOs;
using WardrobePlanner.API.Models;

namespace WardrobePlanner.API.Services;

public class RecommendationService
{
    private readonly WardrobeDbContext _context;

    public RecommendationService(WardrobeDbContext context)
    {
        _context = context;
    }

    public List<OutfitDto> GetRecommendations(string weather, string occasion)
    {
        var allItems = _context.Items.ToList();
        var recommendations = new List<OutfitDto>();

        // Filter items based on weather (season)
        var seasonFilter = weather.ToLower() switch
        {
            "hot" => new[] { "spring", "summer" },
            "mild" => new[] { "spring", "fall" },
            "cold" => new[] { "fall", "winter" },
            _ => new[] { "spring", "summer", "fall", "winter" }
        };

        var availableItems = allItems.Where(item =>
        {
            var itemSeasons = JsonSerializer.Deserialize<List<string>>(item.Seasons) ?? new List<string>();
            return itemSeasons.Any(s => seasonFilter.Contains(s.ToLower()));
        }).ToList();

        // Get items by category
        var tops = availableItems.Where(i => i.Category.ToLower() == "top").ToList();
        var bottoms = availableItems.Where(i => i.Category.ToLower() == "bottom").ToList();
        var outerwear = availableItems.Where(i => i.Category.ToLower() == "outerwear").ToList();
        var shoes = availableItems.Where(i => i.Category.ToLower() == "shoes").ToList();
        var accessories = availableItems.Where(i => i.Category.ToLower() == "accessory").ToList();

        // Apply occasion-based color filters
        Func<Item, bool> colorFilter = occasion.ToLower() switch
        {
            "work" => item =>
            {
                var colors = JsonSerializer.Deserialize<List<string>>(item.Colors) ?? new List<string>();
                var brightColors = new[] { "red", "orange", "yellow", "bright", "neon" };
                return !colors.Any(c => brightColors.Any(bc => c.ToLower().Contains(bc)));
            },
            "date" => item =>
            {
                var colors = JsonSerializer.Deserialize<List<string>>(item.Colors) ?? new List<string>();
                var darkColors = new[] { "black", "navy", "dark", "burgundy", "charcoal" };
                return colors.Any(c => darkColors.Any(dc => c.ToLower().Contains(dc)));
            },
            _ => _ => true // casual - no filter
        };

        tops = tops.Where(colorFilter).ToList();
        bottoms = bottoms.Where(colorFilter).ToList();
        outerwear = outerwear.Where(colorFilter).ToList();

        // Generate 1-3 outfit recommendations
        var maxRecommendations = Math.Min(3, Math.Min(tops.Count, bottoms.Count));
        
        for (int i = 0; i < maxRecommendations && i < tops.Count && i < bottoms.Count; i++)
        {
            var outfitItems = new List<int> { tops[i].Id, bottoms[i].Id };

            // Add outerwear if cold weather
            if (weather.ToLower() == "cold" && outerwear.Any())
            {
                var outerwearItem = outerwear[i % outerwear.Count];
                if (!outfitItems.Contains(outerwearItem.Id))
                {
                    outfitItems.Add(outerwearItem.Id);
                }
            }

            // Optionally add shoes
            if (shoes.Any())
            {
                var shoeItem = shoes[i % shoes.Count];
                if (!outfitItems.Contains(shoeItem.Id))
                {
                    outfitItems.Add(shoeItem.Id);
                }
            }

            recommendations.Add(new OutfitDto
            {
                Id = 0, // Temporary ID for recommendations
                ItemIds = outfitItems,
                Name = $"{occasion} outfit for {weather} weather",
                CreatedAt = DateTime.UtcNow
            });
        }

        return recommendations;
    }
}

