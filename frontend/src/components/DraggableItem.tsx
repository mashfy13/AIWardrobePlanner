import { useDrag } from 'react-dnd';
import { Item } from '../types';
import { getImageUrl } from '../api/client';

interface DraggableItemProps {
  item: Item;
}

export default function DraggableItem({ item }: DraggableItemProps) {
  const [{ isDragging }, drag] = useDrag({
    type: 'item',
    item: item,
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  return (
    <div
      ref={drag}
      className={`bg-gray-50 rounded-lg p-2 cursor-move hover:bg-gray-100 transition-colors ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      <div className="aspect-square bg-gray-200 rounded overflow-hidden mb-2">
        <img
          src={getImageUrl(item.imagePath)}
          alt={item.category}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/100';
          }}
        />
      </div>
      <p className="text-xs text-gray-600 capitalize truncate">{item.category}</p>
    </div>
  );
}

