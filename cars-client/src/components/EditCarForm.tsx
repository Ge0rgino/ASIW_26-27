import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router";
import type { CarFormValues } from "../models/CarFormValues";
import { getCarById, getFeatures, updateCar } from "../services/carService";
import { queryKeys } from "../queries/queryKeys";

export default function EditCarForm() {
  const { id } = useParams<{ id: string }>();
  const carId = id ?? "";
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CarFormValues>({
    defaultValues: {
      brand: "",
      model: "",
      doorsNumber: 5,
      luggageCapacity: 0,
      engineCapacity: 0,
      fuelType: 0,
      productionDate: "",
      averageFuelConsumption: 0,
      bodyType: 0,
      featureIds: [],
    },
  });

  const {
    data: car,
    isPending: isCarPending,
    isError: isCarError,
    error: carError,
  } = useQuery({
    queryKey: queryKeys.car(carId),
    queryFn: ({ signal }) => getCarById(carId, signal),
    enabled: Boolean(id),
  });

  const {
    data: features = [],
    isPending: areFeaturesPending,
    isError: areFeaturesError,
    error: featuresError,
  } = useQuery({
    queryKey: queryKeys.features,
    queryFn: ({ signal }) => getFeatures(signal),
  });

  useEffect(() => {
    if (!car) {
      return;
    }

    reset({
      brand: car.brand,
      model: car.model,
      doorsNumber: car.doorsNumber,
      luggageCapacity: car.luggageCapacity,
      engineCapacity: car.engineCapacity,
      fuelType: car.fuelType,
      productionDate: car.productionDate.substring(0, 10),
      averageFuelConsumption: car.averageFuelConsumption,
      bodyType: car.bodyType,
      featureIds: car.features.map((feature) => feature.id),
    });
  }, [car, reset]);

  const updateMutation = useMutation({
    mutationFn: (values: CarFormValues) => updateCar(carId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.cars,
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.car(carId),
      });
      navigate(`/cars/${carId}`);
    },
  });

  function onSubmit(values: CarFormValues) {
    updateMutation.mutate(values);
  }

  if (!id) {
    return (
      <div className="flex flex-col items-center gap-3 p-5">
        <p className="text-red-500 font-semibold">
          Brak identyfikatora samochodu.
        </p>
        <Link
          to="/cars"
          className="bg-gray-200 text-gray-800 px-4 py-2 rounded-xl hover:bg-gray-300 font-medium transition"
        >
          Powrót do listy
        </Link>
      </div>
    );
  }

  if (isCarPending) {
    return <p className="p-4 text-center">Wczytywanie danych samochodu...</p>;
  }

  if (isCarError) {
    return (
      <div className="flex flex-col items-center gap-3 p-5">
        <p className="text-red-500 text-center">
          Nie udało się pobrać danych do formularza: {carError.message}
        </p>
        <Link
          to="/cars"
          className="bg-gray-200 text-gray-800 px-4 py-2 rounded-xl hover:bg-gray-300 font-medium transition"
        >
          Powrót do listy
        </Link>
      </div>
    );
  }

  if (!car) {
    return (
      <div className="flex flex-col items-center gap-3 p-5">
        <p className="text-red-500 text-center">Nie znaleziono samochodu.</p>
        <Link
          to="/cars"
          className="bg-gray-200 text-gray-800 px-4 py-2 rounded-xl hover:bg-gray-300 font-medium transition"
        >
          Powrót do listy
        </Link>
      </div>
    );
  }

  return (
    <div className="flex justify-center w-full p-5">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-3 justify-center w-full max-w-md"
      >
        <h1 className="font-extrabold text-amber-800 self-center text-2xl">
          Wyedytuj auto
        </h1>

        {updateMutation.isError && (
          <p className="text-red-600 bg-red-100 p-2 rounded-xl text-sm">
            {updateMutation.error.message}
          </p>
        )}

        <label className="text-l font-bold">Marka</label>
        <input
          type="text"
          placeholder="Marka"
          className="p-2 border rounded-xl w-full"
          {...register("brand", {
            required: "Marka jest wymagana",
            minLength: {
              value: 2,
              message: "Marka musi mieć co najmniej 2 znaki",
            },
          })}
        />
        {errors.brand && (
          <p className="text-red-500 text-sm">{errors.brand.message}</p>
        )}

        <label className="text-l font-bold">Model</label>
        <input
          type="text"
          placeholder="Model"
          className="p-2 border rounded-xl"
          {...register("model", {
            required: "Model jest wymagany",
            minLength: {
              value: 1,
              message: "Podaj model samochodu",
            },
          })}
        />
        {errors.model && (
          <p className="text-red-500 text-sm">{errors.model.message}</p>
        )}

        <label className="text-l font-bold">Liczba drzwi</label>
        <input
          type="number"
          placeholder="Liczba drzwi"
          className="p-2 border rounded-xl"
          {...register("doorsNumber", {
            valueAsNumber: true,
            required: "Podaj liczbę drzwi",
            min: {
              value: 2,
              message: "Minimum 2 drzwi",
            },
            max: {
              value: 5,
              message: "Maksimum 5 drzwi",
            },
          })}
        />
        {errors.doorsNumber && (
          <p className="text-red-500 text-sm">{errors.doorsNumber.message}</p>
        )}

        <label className="text-l font-bold">Pojemność bagażnika [l]</label>
        <input
          type="number"
          placeholder="Pojemność"
          className="p-2 border rounded-xl"
          {...register("luggageCapacity", {
            valueAsNumber: true,
            required: "Podaj pojemność bagażnika",
            min: {
              value: 0,
              message: "Wartość nie może być ujemna",
            },
          })}
        />
        {errors.luggageCapacity && (
          <p className="text-red-500 text-sm">
            {errors.luggageCapacity.message}
          </p>
        )}

        <label className="text-l font-bold">
          Pojemność skokowa silnika [cm³]
        </label>
        <input
          type="number"
          placeholder="Pojemność skokowa silnika"
          className="p-2 border rounded-xl"
          {...register("engineCapacity", {
            valueAsNumber: true,
            required: "Podaj pojemność silnika",
            min: {
              value: 1,
              message: "Wartość musi być dodatnia",
            },
          })}
        />
        {errors.engineCapacity && (
          <p className="text-red-500 text-sm">
            {errors.engineCapacity.message}
          </p>
        )}

        <label className="text-l font-bold">Typ paliwa</label>
        <select
          className="p-2 border rounded-xl bg-white"
          {...register("fuelType", {
            valueAsNumber: true,
          })}
        >
          <option value="0">Petrol</option>
          <option value="1">Diesel</option>
          <option value="2">Hybrid</option>
          <option value="3">Electric</option>
          <option value="4">LPG</option>
        </select>

        <label className="text-l font-bold">Data produkcji</label>
        <input
          type="date"
          className="p-2 border rounded-xl"
          {...register("productionDate", {
            required: "Podaj datę produkcji",
          })}
        />
        {errors.productionDate && (
          <p className="text-red-500 text-sm">
            {errors.productionDate.message}
          </p>
        )}

        <label className="text-l font-bold">Średnie spalanie [l/100 km]</label>
        <input
          type="number"
          step="0.1"
          placeholder="Średnie spalanie"
          className="p-2 border rounded-xl"
          {...register("averageFuelConsumption", {
            valueAsNumber: true,
            required: "Podaj średnie spalanie",
            min: {
              value: 0.1,
              message: "Wartość musi być dodatnia",
            },
          })}
        />
        {errors.averageFuelConsumption && (
          <p className="text-red-500 text-sm">
            {errors.averageFuelConsumption.message}
          </p>
        )}

        <label className="text-l font-bold">Typ nadwozia</label>
        <select
          className="p-2 border rounded-xl bg-white"
          {...register("bodyType", {
            valueAsNumber: true,
          })}
        >
          <option value="0">Hatchback</option>
          <option value="1">Sedan</option>
          <option value="2">Kombi</option>
          <option value="3">SUV</option>
          <option value="4">Roadster</option>
        </select>

        <label className="text-l font-bold">Wyposażenie</label>
        {areFeaturesPending && (
          <p className="text-sm text-gray-500">Ładowanie wyposażenia...</p>
        )}
        {areFeaturesError && (
          <p className="text-red-500 text-sm">{featuresError.message}</p>
        )}
        {!areFeaturesPending && !areFeaturesError && (
          <div className="grid grid-cols-2 gap-2 p-2 border rounded-xl">
            {features.map((feature) => (
              <label
                key={feature.id}
                className="flex items-center gap-2 text-sm cursor-pointer"
              >
                <input
                  type="checkbox"
                  value={feature.id}
                  {...register("featureIds")}
                />
                <span>{feature.name}</span>
              </label>
            ))}
          </div>
        )}

        <div className="flex gap-3 mt-2 justify-center">
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="bg-amber-500 min-w-36 border rounded-2xl p-2 hover:bg-amber-600 transition font-medium disabled:opacity-50"
          >
            {updateMutation.isPending ? "Zapisywanie..." : "Zmień"}
          </button>

          <Link
            to={`/cars/${carId}`}
            className="bg-gray-200 text-gray-800 px-4 py-2 rounded-2xl hover:bg-gray-300 font-medium transition flex items-center"
          >
            Anuluj
          </Link>
        </div>
      </form>
    </div>
  );
}
