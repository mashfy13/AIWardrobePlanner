import { Item } from '../types';
import { getImageUrl } from '../api/client';

interface ItemDetailModalProps {
  item: Item;
  onClose: () => void;
  onDelete: (id: number) => void;
}

export default function ItemDetailModal({ item, onClose, onDelete }: ItemDetailModalProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-2xl font-bold text-gray-900 capitalize">{item.category}</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>

          <div className="mb-4">
            <img
              src={getImageUrl(item.imagePath)}
              alt={item.category}
              className="w-full h-96 object-contain bg-gray-100 rounded-lg"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400';
              }}
            />
          </div>

          <div className="space-y-3">
            <div>
              <span className="font-semibold text-gray-700">Colors: </span>
              <span className="text-gray-600">{item.colors.join(', ') || 'N/A'}</span>
            </div>

            <div>
              <span className="font-semibold text-gray-700">Seasons: </span>
              <span className="text-gray-600 capitalize">{item.seasons.join(', ') || 'N/A'}</span>
            </div>

            {item.notes && (
              <div>
                <span className="font-semibold text-gray-700">Notes: </span>
                <span className="text-gray-600">{item.notes}</span>
              </div>
            )}

            <div>
              <span className="font-semibold text-gray-700">Added: </span>
              <span className="text-gray-600">{new Date(item.createdAt).toLocaleDateString()}</span>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={() => {
                onDelete(item.id);
                onClose();
              }}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
            >
              Delete
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

