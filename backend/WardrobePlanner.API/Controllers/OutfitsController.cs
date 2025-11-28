using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using WardrobePlanner.API.Data;
using WardrobePlanner.API.DTOs;
using WardrobePlanner.API.Models;

namespace WardrobePlanner.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OutfitsController : ControllerBase
{
    private readonly WardrobeDbContext _context;

    public OutfitsController(WardrobeDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<OutfitDto>>> GetOutfits()
    {
        var outfits = await _context.Outfits
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();

        var outfitDtos = outfits.Select(outfit => new OutfitDto
        {
            Id = outfit.Id,
            ItemIds = JsonSerializer.Deserialize<List<int>>(outfit.ItemIds) ?? new List<int>(),
            Name = outfit.Name,
            CreatedAt = outfit.CreatedAt
        }).ToList();

        return Ok(outfitDtos);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<OutfitDto>> GetOutfit(int id)
    {
        var outfit = await _context.Outfits.FindAsync(id);

        if (outfit == null)
        {
            return NotFound();
        }

        var outfitDto = new OutfitDto
        {
            Id = outfit.Id,
            ItemIds = JsonSerializer.Deserialize<List<int>>(outfit.ItemIds) ?? new List<int>(),
            Name = outfit.Name,
            CreatedAt = outfit.CreatedAt
        };

        return Ok(outfitDto);
    }

    [HttpPost]
    public async Task<ActionResult<OutfitDto>> CreateOutfit(CreateOutfitDto dto)
    {
        var outfit = new Outfit
        {
            ItemIds = JsonSerializer.Serialize(dto.ItemIds),
            Name = dto.Name,
            CreatedAt = DateTime.UtcNow
        };

        _context.Outfits.Add(outfit);
        await _context.SaveChangesAsync();

        var outfitDto = new OutfitDto
        {
            Id = outfit.Id,
            ItemIds = dto.ItemIds,
            Name = outfit.Name,
            CreatedAt = outfit.CreatedAt
        };

        return CreatedAtAction(nameof(GetOutfit), new { id = outfit.Id }, outfitDto);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteOutfit(int id)
    {
        var outfit = await _context.Outfits.FindAsync(id);

        if (outfit == null)
        {
            return NotFound();
        }

        _context.Outfits.Remove(outfit);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}

