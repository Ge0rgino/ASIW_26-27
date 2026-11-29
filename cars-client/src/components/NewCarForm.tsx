import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import type { CarFormValues } from "../models/CarFormValues";
import { createCar, getFeatures } from "../services/carService";
import { queryKeys } from "../queries/queryKeys";

export default function NewCarForm() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CarFormValues>({
    defaultValues: {
      brand: "",
      model: "",
      doorsNumber: 5,
      luggageCapacity: 400,
      engineCapacity: 1600,
      fuelType: 0,
      productionDate: "",
      averageFuelConsumption: 6.5,
      bodyType: 0,
      featureIds: [],
    },
  });

  const {
    data: features = [],
    isPending: featuresPending,
    isError: featuresError,
    error: featuresErrorObj,
  } = useQuery({
    queryKey: queryKeys.features,
    queryFn: ({ signal }) => getFeatures(signal),
  });

  const createMutation = useMutation({
    mutationFn: createCar,
    onSuccess: (createdCar) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.cars,
      });
      navigate(`/cars/${createdCar.id}`);
    },
  });

  function onSubmit(values: CarFormValues) {
    createMutation.mutate(values);
  }

  return (
    <div className="flex justify-center w-full p-5">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-3 justify-center w-full max-w-md"
      >
        <h1 className="font-extrabold text-amber-800 self-center text-2xl">
          Dodaj auto
        </h1>

        {createMutation.isError && (
          <p className="text-red-600 bg-red-100 p-2 rounded-xl text-sm">
            {createMutation.error.message}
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
        {featuresPending && (
          <p className="text-sm text-gray-500">Ładowanie wyposażenia...</p>
        )}
        {featuresError && (
          <p className="text-red-500 text-sm">{featuresErrorObj.message}</p>
        )}
        {!featuresPending && !featuresError && (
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

        <button
          type="submit"
          disabled={createMutation.isPending}
          className="bg-green-400 min-w-40 mt-2 self-center border rounded-2xl p-2 hover:bg-green-600 transition disabled:opacity-50"
        >
          {createMutation.isPending ? "Zapisywanie..." : "Dodaj"}
        </button>
      </form>
    </div>
  );
}
