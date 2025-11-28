import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { itemsApi } from '../api/client';
import { CreateItemDto } from '../types';

const categories = ['top', 'bottom', 'outerwear', 'shoes', 'accessory'];
const seasons = ['spring', 'summer', 'fall', 'winter'];
const colors = ['black', 'white', 'red', 'blue', 'green', 'yellow', 'brown', 'gray', 'pink', 'purple', 'orange', 'navy'];

export default function ItemUpload() {
  const [image, setImage] = useState<File | null>(null);
  const [category, setCategory] = useState('');
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSeasons, setSelectedSeasons] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [preview, setPreview] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: { dto: CreateItemDto; image: File }) => itemsApi.create(data.dto, data.image),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
      // Reset form
      setImage(null);
      setCategory('');
      setSelectedColors([]);
      setSelectedSeasons([]);
      setNotes('');
      setPreview(null);
      alert('Item uploaded successfully!');
    },
    onError: (error) => {
      console.error('Upload error:', error);
      alert('Failed to upload item. Please try again.');
    },
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleColorToggle = (color: string) => {
    setSelectedColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
    );
  };

  const handleSeasonToggle = (season: string) => {
    setSelectedSeasons((prev) =>
      prev.includes(season) ? prev.filter((s) => s !== season) : [...prev, season]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!image || !category || selectedColors.length === 0 || selectedSeasons.length === 0) {
      alert('Please fill in all required fields (image, category, at least one color, and at least one season)');
      return;
    }

    const dto: CreateItemDto = {
      category,
      colors: selectedColors,
      seasons: selectedSeasons,
      notes: notes || undefined,
    };

    mutation.mutate({ dto, image });
  };

  return (
    <div className="px-4 py-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Upload Clothing Item</h2>

      <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-lg p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Image <span className="text-red-500">*</span>
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
            required
          />
          {preview && (
            <div className="mt-4">
              <img src={preview} alt="Preview" className="max-w-xs h-48 object-contain bg-gray-100 rounded-lg" />
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category <span className="text-red-500">*</span>
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            required
          >
            <option value="">Select category</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Colors <span className="text-red-500">*</span> (Select at least one)
          </label>
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => handleColorToggle(color)}
                className={`px-3 py-1 rounded-full text-sm border ${
                  selectedColors.includes(color)
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-indigo-500'
                }`}
              >
                {color.charAt(0).toUpperCase() + color.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Seasons <span className="text-red-500">*</span> (Select at least one)
          </label>
          <div className="flex flex-wrap gap-2">
            {seasons.map((season) => (
              <button
                key={season}
                type="button"
                onClick={() => handleSeasonToggle(season)}
                className={`px-3 py-1 rounded-full text-sm border ${
                  selectedSeasons.includes(season)
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-indigo-500'
                }`}
              >
                {season.charAt(0).toUpperCase() + season.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Add any additional notes about this item..."
          />
        </div>

        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {mutation.isPending ? 'Uploading...' : 'Upload Item'}
        </button>
      </form>
    </div>
  );
}

