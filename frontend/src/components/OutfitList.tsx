import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { outfitsApi, itemsApi, getImageUrl } from '../api/client';
import { Outfit, Item } from '../types';
import { useState, useEffect } from 'react';

export default function OutfitList() {
  const queryClient = useQueryClient();
  const [outfitItemsMap, setOutfitItemsMap] = useState<Record<number, Item[]>>({});

  const { data: outfits = [], isLoading: outfitsLoading } = useQuery({
    queryKey: ['outfits'],
    queryFn: outfitsApi.getAll,
  });

  const { data: allItems = [] } = useQuery({
    queryKey: ['items'],
    queryFn: itemsApi.getAll,
  });

  useEffect(() => {
    const map: Record<number, Item[]> = {};
    outfits.forEach((outfit) => {
      map[outfit.id] = outfit.itemIds
        .map((id) => allItems.find((item) => item.id === id))
        .filter((item): item is Item => item !== undefined);
    });
    setOutfitItemsMap(map);
  }, [outfits, allItems]);

  const deleteMutation = useMutation({
    mutationFn: outfitsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['outfits'] });
    },
  });

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this outfit?')) {
      await deleteMutation.mutateAsync(id);
    }
  };

  if (outfitsLoading) {
    return <div className="px-4 py-6 text-center">Loading outfits...</div>;
  }

  return (
    <div className="px-4 py-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">My Outfits</h2>

      {outfits.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No outfits saved yet. Create an outfit in the Outfit Builder!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {outfits.map((outfit) => {
            const items = outfitItemsMap[outfit.id] || [];
            return (
              <div key={outfit.id} className="bg-white rounded-lg shadow-md p-4">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {outfit.name || `Outfit #${outfit.id}`}
                  </h3>
                  <button
                    onClick={() => handleDelete(outfit.id)}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    Delete
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-4">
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

                <p className="text-xs text-gray-500">
                  Created: {new Date(outfit.createdAt).toLocaleDateString()}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

