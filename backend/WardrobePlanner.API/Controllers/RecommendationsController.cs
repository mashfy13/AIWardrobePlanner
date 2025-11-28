using Microsoft.AspNetCore.Mvc;
using WardrobePlanner.API.DTOs;
using WardrobePlanner.API.Services;

namespace WardrobePlanner.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RecommendationsController : ControllerBase
{
    private readonly RecommendationService _recommendationService;

    public RecommendationsController(RecommendationService recommendationService)
    {
        _recommendationService = recommendationService;
    }

    [HttpPost]
    public ActionResult<IEnumerable<OutfitDto>> GetRecommendations(RecommendationRequestDto request)
    {
        var recommendations = _recommendationService.GetRecommendations(request.Weather, request.Occasion);
        return Ok(recommendations);
    }
}

