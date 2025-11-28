import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDrop } from 'react-dnd';
import { itemsApi, outfitsApi, getImageUrl } from '../api/client';
import { Item } from '../types';
import DraggableItem from './DraggableItem';

export default function OutfitBuilder() {
  const [outfitItems, setOutfitItems] = useState<Item[]>([]);
  const [outfitName, setOutfitName] = useState('');

  const queryClient = useQueryClient();

  const { data: allItems = [], isLoading } = useQuery({
    queryKey: ['items'],
    queryFn: () => itemsApi.getAll(),
  });

  const createOutfitMutation = useMutation({
    mutationFn: outfitsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['outfits'] });
      setOutfitItems([]);
      setOutfitName('');
      alert('Outfit saved successfully!');
    },
  });

  const [{ isOver }, drop] = useDrop({
    accept: 'item',
    drop: (item: Item) => {
      if (!outfitItems.find((i) => i.id === item.id)) {
        setOutfitItems([...outfitItems, item]);
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });

  const removeItem = (itemId: number) => {
    setOutfitItems(outfitItems.filter((item) => item.id !== itemId));
  };

  const handleSave = () => {
    if (outfitItems.length === 0) {
      alert('Please add at least one item to the outfit');
      return;
    }

    createOutfitMutation.mutate({
      itemIds: outfitItems.map((item) => item.id),
      name: outfitName || undefined,
    });
  };

  const groupedItems = allItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, Item[]>);

  return (
    <div className="px-4 py-6 h-[calc(100vh-8rem)] flex gap-6">
      {/* Sidebar with items */}
      <div className="w-64 bg-white rounded-lg shadow-md p-4 overflow-y-auto">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Wardrobe Items</h3>
        {isLoading ? (
          <div className="text-center text-gray-500">Loading...</div>
        ) : (
          <div className="space-y-4">
            {Object.entries(groupedItems).map(([category, items]) => (
              <div key={category}>
                <h4 className="text-sm font-medium text-gray-700 mb-2 capitalize">{category}</h4>
                <div className="space-y-2">
                  {items.map((item) => (
                    <DraggableItem key={item.id} item={item} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Outfit canvas */}
      <div className="flex-1 flex flex-col">
        <div className="mb-4">
          <input
            type="text"
            value={outfitName}
            onChange={(e) => setOutfitName(e.target.value)}
            placeholder="Outfit name (optional)"
            className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        <div
          ref={drop}
          className={`flex-1 bg-white rounded-lg shadow-md p-6 border-2 border-dashed ${
            isOver ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300'
          }`}
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Outfit Canvas</h3>
          {outfitItems.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-400">
              Drag items here to build your outfit
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {outfitItems.map((item) => (
                <div key={item.id} className="relative group">
                  <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                    <img
                      src={getImageUrl(item.imagePath)}
                      alt={item.category}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://via.placeholder.com/200';
                      }}
                    />
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="absolute top-2 right-2 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ×
                  </button>
                  <p className="mt-2 text-sm text-gray-700 capitalize text-center">{item.category}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 flex justify-end">
          <button
            onClick={handleSave}
            disabled={outfitItems.length === 0 || createOutfitMutation.isPending}
            className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {createOutfitMutation.isPending ? 'Saving...' : 'Save Outfit'}
          </button>
        </div>
      </div>
    </div>
  );
}

