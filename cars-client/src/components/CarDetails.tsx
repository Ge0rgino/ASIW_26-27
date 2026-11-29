import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, Link, useNavigate } from "react-router";
import { getCarById, deleteCar, deleteCarPhoto } from "../services/carService";
import { queryKeys } from "../queries/queryKeys";
import { useAuthStore } from "../store/useAuthStore";
import { useCarUiStore } from "../store/useCarUiStore";
import { bodyTypeNames, fuelTypeNames } from "../models/Car";
import CarPhotoUpload from "../components/CarPhotoUpload";

export default function CarDetails() {
  const { id } = useParams<{ id: string }>();
  const carId = id ?? "";
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const user = useAuthStore((state) => state.user);
  const favoriteCarIdsByUser = useCarUiStore(
    (state) => state.favoriteCarIdsByUser,
  );
  const toggleFavorite = useCarUiStore((state) => state.toggleFavorite);
  const removeFavorite = useCarUiStore((state) => state.removeFavorite);

  const favoriteCarIds = user ? (favoriteCarIdsByUser[user.id] ?? []) : [];
  const isAdmin = user?.roles.includes("Admin") ?? false;

  const {
    data: car,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: queryKeys.car(carId),
    queryFn: ({ signal }) => getCarById(carId, signal),
    enabled: Boolean(id),
  });

  const deleteCarMutation = useMutation({
    mutationFn: () => deleteCar(carId),
    onSuccess: () => {
      if (user) {
        removeFavorite(user.id, carId);
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.cars });
      queryClient.removeQueries({ queryKey: queryKeys.car(carId) });
      navigate("/cars");
    },
  });

  const deletePhotoMutation = useMutation({
    mutationFn: (photoId: string) => deleteCarPhoto(carId, photoId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.car(carId) });
    },
  });

  if (!id) {
    return (
      <p className="p-4 text-red-500 text-center">
        Brak identyfikatora samochodu.
      </p>
    );
  }

  if (isPending) {
    return <p className="p-4 text-center">Ładowanie szczegółów...</p>;
  }

  if (isError) {
    return (
      <p className="p-4 text-red-500 text-center">
        Nie udało się pobrać szczegółów: {error.message}
      </p>
    );
  }

  if (!car) {
    return (
      <p className="p-4 text-red-500 text-center">Nie znaleziono samochodu.</p>
    );
  }

  const isFavorite = favoriteCarIds.includes(car.id);
  const mainPhoto = car.photos.find((photo) => photo.isMain) ?? car.photos[0];

  function handleDelete() {
    if (!car) return;

    const confirmed = window.confirm(
      `Czy na pewno chcesz usunąć auto ${car.brand} ${car.model}?`,
    );

    if (!confirmed) return;

    deleteCarMutation.mutate();
  }

  function handleDeletePhoto(photoId: string) {
    const confirmed = window.confirm("Czy na pewno chcesz usunąć to zdjęcie?");
    if (!confirmed) return;

    deletePhotoMutation.mutate(photoId);
  }

  return (
    <div className="flex justify-center w-full p-5">
      <div className="w-full md:w-1/2 max-w-2xl bg-gray-100 p-6 rounded-2xl shadow-md border border-gray-200 flex flex-col gap-5">
        <div className="flex justify-between items-center border-b pb-2">
          <h1 className="text-2xl font-bold text-gray-800">
            {car.brand} {car.model}
          </h1>

          {user && (
            <button
              type="button"
              className={
                isFavorite
                  ? "bg-yellow-400 hover:bg-yellow-500 text-black font-medium px-4 py-2 rounded-xl shadow-xs transition-colors"
                  : "bg-gray-50 hover:bg-gray-200 text-gray-800 font-medium px-4 py-2 rounded-xl shadow-xs transition-colors"
              }
              onClick={() => toggleFavorite(user.id, car.id)}
            >
              {isFavorite ? "Usuń z ulubionych" : "Dodaj do ulubionych"}
            </button>
          )}
        </div>

        {deleteCarMutation.isError && (
          <p className="text-red-500 text-sm">
            {deleteCarMutation.error.message}
          </p>
        )}

        {deletePhotoMutation.isError && (
          <p className="text-red-500 text-sm">
            {deletePhotoMutation.error.message}
          </p>
        )}

        {/* Główne zdjęcie */}
        {mainPhoto ? (
          <img
            src={mainPhoto.url}
            alt={`${car.brand} ${car.model}`}
            className="w-full max-h-80 object-cover rounded-xl shadow-xs"
          />
        ) : (
          <div className="w-full p-8 text-center text-gray-500 bg-gray-200 rounded-xl">
            Brak zdjęcia
          </div>
        )}

        {/* Dane samochodu */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-gray-700">
          <div>
            <span className="font-semibold">Liczba drzwi: </span>
            {car.doorsNumber}
          </div>
          <div>
            <span className="font-semibold">Pojemność bagażnika: </span>
            {car.luggageCapacity} l
          </div>
          <div>
            <span className="font-semibold">Pojemność silnika: </span>
            {car.engineCapacity} cm³
          </div>
          <div>
            <span className="font-semibold">Typ paliwa: </span>
            {fuelTypeNames[car.fuelType] ?? "Nieznany"}
          </div>
          <div>
            <span className="font-semibold">Data produkcji: </span>
            {car.productionDate.substring(0, 10)}
          </div>
          <div>
            <span className="font-semibold">Średnie spalanie: </span>
            {car.averageFuelConsumption} l/100 km
          </div>
          <div>
            <span className="font-semibold">Typ nadwozia: </span>
            {bodyTypeNames[car.bodyType] ?? "Nieznany"}
          </div>
        </div>

        {/* Wyposażenie */}
        <div className="border-t pt-3">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">
            Wyposażenie
          </h2>
          {car.features.length === 0 ? (
            <p className="text-gray-500 text-sm">
              Brak przypisanego wyposażenia.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {car.features.map((feature) => (
                <span
                  key={feature.id}
                  className="bg-gray-200 text-gray-800 text-sm px-3 py-1 rounded-full"
                >
                  {feature.name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Galeria zdjęć */}
        <div className="border-t pt-3">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">
            Galeria zdjęć
          </h2>
          {car.photos.length === 0 ? (
            <p className="text-gray-500 text-sm">Brak zdjęć samochodu.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {car.photos.map((photo) => (
                <div
                  key={photo.id}
                  className="bg-white rounded-xl overflow-hidden shadow-xs border border-gray-200 flex flex-col justify-between"
                >
                  <img
                    src={photo.url}
                    alt={`Zdjęcie ${car.brand} ${car.model}`}
                    className="w-full h-28 object-cover"
                  />
                  <div className="p-2 flex flex-col gap-1">
                    {photo.isMain && (
                      <span className="bg-blue-600 text-white text-xs font-medium px-2 py-0.5 rounded-md w-fit">
                        Główne
                      </span>
                    )}
                    {isAdmin && (
                      <button
                        type="button"
                        disabled={deletePhotoMutation.isPending}
                        onClick={() => handleDeletePhoto(photo.id)}
                        className="bg-red-600 text-white text-xs font-bold py-1 px-2 rounded-lg hover:bg-red-700 transition w-full disabled:opacity-50"
                      >
                        Usuń
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upload nowego zdjęcia */}
        <CarPhotoUpload carId={car.id} />

        {/* Akcje */}
        <div className="flex gap-3 mt-2 pt-3 border-t justify-end">
          <Link
            to="/cars"
            className="bg-gray-200 text-gray-800 px-4 py-2 rounded-xl hover:bg-gray-300 font-medium transition"
          >
            Powrót do listy
          </Link>

          <Link
            to={`/cars/${car.id}/edit`}
            className="bg-amber-500 text-gray-800 px-4 py-2 rounded-xl hover:bg-amber-600 font-medium transition"
          >
            Wyedytuj
          </Link>

          {isAdmin && (
            <button
              type="button"
              disabled={deleteCarMutation.isPending}
              onClick={handleDelete}
              className="bg-red-600 text-white px-4 py-2 rounded-xl hover:bg-red-700 font-bold transition text-sm disabled:opacity-50"
            >
              {deleteCarMutation.isPending ? "Usuwanie..." : "Usuń"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
