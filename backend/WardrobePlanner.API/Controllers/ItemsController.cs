using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using WardrobePlanner.API.Data;
using WardrobePlanner.API.DTOs;
using WardrobePlanner.API.Models;

namespace WardrobePlanner.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ItemsController : ControllerBase
{
    private readonly WardrobeDbContext _context;
    private readonly IWebHostEnvironment _environment;
    private readonly ILogger<ItemsController> _logger;

    public ItemsController(
        WardrobeDbContext context,
        IWebHostEnvironment environment,
        ILogger<ItemsController> logger)
    {
        _context = context;
        _environment = environment;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ItemDto>>> GetItems(
        [FromQuery] string? category = null,
        [FromQuery] string? season = null,
        [FromQuery] string? color = null)
    {
        var query = _context.Items.AsQueryable();

        if (!string.IsNullOrEmpty(category))
        {
            query = query.Where(i => i.Category.ToLower() == category.ToLower());
        }

        var items = await query.OrderByDescending(i => i.CreatedAt).ToListAsync();

        // Filter by season and color after materialization (SQLite JSON support is limited)
        if (!string.IsNullOrEmpty(season))
        {
            items = items.Where(i =>
            {
                var itemSeasons = JsonSerializer.Deserialize<List<string>>(i.Seasons) ?? new List<string>();
                return itemSeasons.Any(s => s.Equals(season, StringComparison.OrdinalIgnoreCase));
            }).ToList();
        }

        if (!string.IsNullOrEmpty(color))
        {
            items = items.Where(i =>
            {
                var itemColors = JsonSerializer.Deserialize<List<string>>(i.Colors) ?? new List<string>();
                return itemColors.Any(c => c.Contains(color, StringComparison.OrdinalIgnoreCase));
            }).ToList();
        }

        var itemDtos = items.Select(item => new ItemDto
        {
            Id = item.Id,
            ImagePath = item.ImagePath,
            Category = item.Category,
            Colors = JsonSerializer.Deserialize<List<string>>(item.Colors) ?? new List<string>(),
            Seasons = JsonSerializer.Deserialize<List<string>>(item.Seasons) ?? new List<string>(),
            Notes = item.Notes,
            CreatedAt = item.CreatedAt
        }).ToList();

        return Ok(itemDtos);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ItemDto>> GetItem(int id)
    {
        var item = await _context.Items.FindAsync(id);

        if (item == null)
        {
            return NotFound();
        }

        var itemDto = new ItemDto
        {
            Id = item.Id,
            ImagePath = item.ImagePath,
            Category = item.Category,
            Colors = JsonSerializer.Deserialize<List<string>>(item.Colors) ?? new List<string>(),
            Seasons = JsonSerializer.Deserialize<List<string>>(item.Seasons) ?? new List<string>(),
            Notes = item.Notes,
            CreatedAt = item.CreatedAt
        };

        return Ok(itemDto);
    }

    [HttpPost]
    public async Task<ActionResult<ItemDto>> CreateItem([FromForm] CreateItemDto dto, [FromForm] IFormFile? image)
    {
        string imagePath = string.Empty;

        if (image != null && image.Length > 0)
        {
            var imagesDir = Path.Combine(_environment.ContentRootPath, "data", "images");
            Directory.CreateDirectory(imagesDir);

            var fileName = $"{Guid.NewGuid()}{Path.GetExtension(image.FileName)}";
            imagePath = Path.Combine("data", "images", fileName);
            var fullPath = Path.Combine(_environment.ContentRootPath, imagePath);

            using (var stream = new FileStream(fullPath, FileMode.Create))
            {
                await image.CopyToAsync(stream);
            }
        }

        var item = new Item
        {
            ImagePath = imagePath,
            Category = dto.Category,
            Colors = JsonSerializer.Serialize(dto.Colors),
            Seasons = JsonSerializer.Serialize(dto.Seasons),
            Notes = dto.Notes,
            CreatedAt = DateTime.UtcNow
        };

        _context.Items.Add(item);
        await _context.SaveChangesAsync();

        var itemDto = new ItemDto
        {
            Id = item.Id,
            ImagePath = item.ImagePath,
            Category = item.Category,
            Colors = dto.Colors,
            Seasons = dto.Seasons,
            Notes = item.Notes,
            CreatedAt = item.CreatedAt
        };

        return CreatedAtAction(nameof(GetItem), new { id = item.Id }, itemDto);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateItem(int id, [FromForm] UpdateItemDto dto, [FromForm] IFormFile? image)
    {
        var item = await _context.Items.FindAsync(id);

        if (item == null)
        {
            return NotFound();
        }

        // Handle image update
        if (image != null && image.Length > 0)
        {
            // Delete old image if exists
            if (!string.IsNullOrEmpty(item.ImagePath))
            {
                var oldPath = Path.Combine(_environment.ContentRootPath, item.ImagePath);
                if (System.IO.File.Exists(oldPath))
                {
                    System.IO.File.Delete(oldPath);
                }
            }

            // Save new image
            var imagesDir = Path.Combine(_environment.ContentRootPath, "data", "images");
            Directory.CreateDirectory(imagesDir);

            var fileName = $"{Guid.NewGuid()}{Path.GetExtension(image.FileName)}";
            item.ImagePath = Path.Combine("data", "images", fileName);
            var fullPath = Path.Combine(_environment.ContentRootPath, item.ImagePath);

            using (var stream = new FileStream(fullPath, FileMode.Create))
            {
                await image.CopyToAsync(stream);
            }
        }

        item.Category = dto.Category;
        item.Colors = JsonSerializer.Serialize(dto.Colors);
        item.Seasons = JsonSerializer.Serialize(dto.Seasons);
        item.Notes = dto.Notes;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteItem(int id)
    {
        var item = await _context.Items.FindAsync(id);

        if (item == null)
        {
            return NotFound();
        }

        // Delete image file
        if (!string.IsNullOrEmpty(item.ImagePath))
        {
            var imagePath = Path.Combine(_environment.ContentRootPath, item.ImagePath);
            if (System.IO.File.Exists(imagePath))
            {
                System.IO.File.Delete(imagePath);
            }
        }

        _context.Items.Remove(item);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}

