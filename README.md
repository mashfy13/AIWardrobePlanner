# AI-Assisted Personal Wardrobe & Outfit Planner

A single-user local-first prototype of a wardrobe manager and outfit planner built with ASP.NET Core Web API (backend) and React + TypeScript (frontend).

## Features

- **Wardrobe Management**: Upload clothing images with metadata (category, colors, seasons, notes)
- **Gallery View**: Browse wardrobe items with filtering by category, season, and color
- **Outfit Builder**: Create outfits via drag-and-drop interface
- **Outfit Recommendations**: Get rule-based outfit suggestions based on weather and occasion
- **Local Storage**: All data stored locally using SQLite and file system

## Tech Stack

### Backend
- ASP.NET Core 8.0 Web API (C#)
- Entity Framework Core with SQLite
- Local file storage for images

### Frontend
- React 18 with TypeScript
- Vite for development
- TailwindCSS for styling
- React Query for data fetching
- React DnD for drag-and-drop functionality

## Project Structure

```
AIWardrobePlanner/
├── backend/
│   └── WardrobePlanner.API/
│       ├── Controllers/      # API endpoints
│       ├── Data/            # DbContext
│       ├── DTOs/            # Data transfer objects
│       ├── Models/          # Entity models
│       └── Services/        # Business logic
├── frontend/
│   └── src/
│       ├── api/             # API client
│       ├── components/      # React components
│       └── types/           # TypeScript types
└── data/                    # SQLite DB and images (created at runtime)
```

## Getting Started

### Prerequisites

- .NET 8.0 SDK
- Node.js 18+ and npm/yarn
- SQLite (included with .NET)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend/WardrobePlanner.API
```

2. Restore dependencies:
```bash
dotnet restore
```

3. Run the API:
```bash
dotnet run
```

The API will be available at `http://localhost:5000` and Swagger UI at `http://localhost:5000/swagger`.

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`.

## API Endpoints

### Items
- `GET /api/items` - Get all items (with optional filters: category, season, color)
- `GET /api/items/{id}` - Get item by ID
- `POST /api/items` - Create new item (multipart/form-data with image)
- `PUT /api/items/{id}` - Update item
- `DELETE /api/items/{id}` - Delete item

### Outfits
- `GET /api/outfits` - Get all outfits
- `GET /api/outfits/{id}` - Get outfit by ID
- `POST /api/outfits` - Create new outfit
- `DELETE /api/outfits/{id}` - Delete outfit

### Recommendations
- `POST /api/recommendations` - Get outfit recommendations
  - Body: `{ "weather": "hot|mild|cold", "occasion": "work|date|casual" }`

## Data Storage

- **Database**: SQLite file at `backend/WardrobePlanner.API/data/db.sqlite`
- **Images**: Stored in `backend/WardrobePlanner.API/data/images/`

## Future Enhancements

The project is architected with the following future enhancements in mind:

- **Multi-user support**: JWT authentication ready (controllers can be extended)
- **Cloud deployment**: Stateless API design, ready for cloud storage
- **ML integration**: Service layer separation allows easy ML model integration
- **Auto-tagging**: Can be added via CLIP/ViT models in the RecommendationService

## Development Notes

- The backend uses `EnsureCreated()` for database initialization. For production, use migrations.
- Images are served as static files from `/images` endpoint.
- CORS is configured to allow the frontend development server.

## License

MIT

