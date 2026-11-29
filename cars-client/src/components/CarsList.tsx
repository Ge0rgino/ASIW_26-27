import CarCard from "./CarCard";
import SearchBar from "./SearchBar";
import { getCars } from "../services/carService";
import { useCarUiStore } from "../store/useCarUiStore";
import { useAuthStore } from "../store/useAuthStore";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../queries/queryKeys";

export default function CarsList() {
  const {
    data: cars = [],
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: queryKeys.cars,
    queryFn: ({ signal }) => getCars(signal),
  });

  const user = useAuthStore((state) => state.user);
  const searchTerm = useCarUiStore((state) => state.searchTerm);
  const showFavoritesOnly = useCarUiStore((state) => state.showFavoritesOnly);
  const favoriteCarIdsByUser = useCarUiStore(
    (state) => state.favoriteCarIdsByUser,
  );
  const toggleFavorite = useCarUiStore((state) => state.toggleFavorite);

  const favoriteCarIds = user ? (favoriteCarIdsByUser[user.id] ?? []) : [];
  const normalizedSearch = searchTerm.trim().toLowerCase();

  const visibleCars = cars.filter((car) => {
    const matchesSearch =
      car.brand.toLowerCase().includes(normalizedSearch) ||
      car.model.toLowerCase().includes(normalizedSearch);

    const matchesFavorite =
      !showFavoritesOnly || favoriteCarIds.includes(car.id);

    return matchesSearch && matchesFavorite;
  });

  if (isPending) {
    return <p>Ładowanie...</p>;
  }

  if (isError) {
    return <p className="text-red-400">{error.message}</p>;
  }

  return (
    <div className="flex flex-col w-full p-4">
      <SearchBar />

      {visibleCars.length === 0 ? (
        <p className="p-4">Nie znaleziono żadnych samochodów.</p>
      ) : (
        <div className="grid grid-cols-6 gap-4 p-4 w-full">
          {visibleCars.map((car) => (
            <CarCard
              key={car.id}
              car={car}
              isFavorite={favoriteCarIds.includes(car.id)}
              onToggleFavorite={() => {
                if (user) {
                  toggleFavorite(user.id, car.id);
                }
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
