import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { recommendationsApi, itemsApi, getImageUrl } from '../api/client';
import { RecommendationRequest, Outfit, Item } from '../types';
import { useEffect } from 'react';

export default function Recommendations() {
  const [weather, setWeather] = useState<'hot' | 'mild' | 'cold'>('mild');
  const [occasion, setOccasion] = useState<'work' | 'date' | 'casual'>('casual');
  const [recommendations, setRecommendations] = useState<Outfit[]>([]);
  const [outfitItemsMap, setOutfitItemsMap] = useState<Record<number, Item[]>>({});

  const { data: allItems = [] } = useQuery({
    queryKey: ['items'],
    queryFn: itemsApi.getAll,
  });

  const { data: fetchedRecommendations = [], isLoading } = useQuery({
    queryKey: ['recommendations', weather, occasion],
    queryFn: () => recommendationsApi.getRecommendations({ weather, occasion }),
    enabled: false, // Manual trigger
  });

  useEffect(() => {
    if (fetchedRecommendations.length > 0) {
      setRecommendations(fetchedRecommendations);
      const map: Record<number, Item[]> = {};
      fetchedRecommendations.forEach((outfit, index) => {
        map[index] = outfit.itemIds
          .map((id) => allItems.find((item) => item.id === id))
          .filter((item): item is Item => item !== undefined);
      });
      setOutfitItemsMap(map);
    }
  }, [fetchedRecommendations, allItems]);

  const handleGetRecommendations = () => {
    // Trigger the query manually
    recommendationsApi.getRecommendations({ weather, occasion }).then((recs) => {
      setRecommendations(recs);
      const map: Record<number, Item[]> = {};
      recs.forEach((outfit, index) => {
        map[index] = outfit.itemIds
          .map((id) => allItems.find((item) => item.id === id))
          .filter((item): item is Item => item !== undefined);
      });
      setOutfitItemsMap(map);
    });
  };

  return (
    <div className="px-4 py-6 max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Outfit Recommendations</h2>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Weather</label>
            <select
              value={weather}
              onChange={(e) => setWeather(e.target.value as 'hot' | 'mild' | 'cold')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="hot">Hot</option>
              <option value="mild">Mild</option>
              <option value="cold">Cold</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Occasion</label>
            <select
              value={occasion}
              onChange={(e) => setOccasion(e.target.value as 'work' | 'date' | 'casual')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="work">Work</option>
              <option value="date">Date</option>
              <option value="casual">Casual</option>
            </select>
          </div>
        </div>

        <button
          onClick={handleGetRecommendations}
          disabled={isLoading}
          className="w-full md:w-auto px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Getting Recommendations...' : 'Get Recommendations'}
        </button>
      </div>

      {recommendations.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recommendations.map((outfit, index) => {
            const items = outfitItemsMap[index] || [];
            return (
              <div key={index} className="bg-white rounded-lg shadow-md p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {outfit.name || `Recommendation ${index + 1}`}
                </h3>

                <div className="grid grid-cols-2 gap-2">
                  {items.map((item) => (
                    <div key={item.id} className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                      <img
                        src={getImageUrl(item.imagePath)}
                        alt={item.category}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://via.placeholder.com/150';
                        }}
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-500">
                    {items.map((item) => item.category).join(', ')}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {recommendations.length === 0 && !isLoading && (
        <div className="text-center py-12 text-gray-500">
          Select weather and occasion, then click "Get Recommendations" to see outfit suggestions.
        </div>
      )}
    </div>
  );
}

