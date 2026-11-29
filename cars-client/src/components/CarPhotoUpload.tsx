import { useState, type ChangeEvent, type SyntheticEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { uploadCarPhoto } from "../services/carService";
import { queryKeys } from "../queries/queryKeys";

interface Props {
  carId: string;
}

export default function CarPhotoUpload({ carId }: Props) {
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);

  const uploadMutation = useMutation({
    mutationFn: (selectedFile: File) => uploadCarPhoto(carId, selectedFile),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.car(carId),
      });
      setFile(null);
    },
  });

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0] ?? null;
    setFile(selectedFile);
  }

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      return;
    }
    uploadMutation.mutate(file);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-4 rounded-xl border border-gray-200 flex flex-col gap-3"
    >
      <h2 className="text-lg font-semibold text-gray-800">Dodaj zdjęcie</h2>

      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
      />

      <button
        type="submit"
        disabled={!file || uploadMutation.isPending}
        className="bg-blue-600 text-white font-medium px-4 py-2 rounded-xl hover:bg-blue-700 transition w-fit disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {uploadMutation.isPending ? "Wysyłanie..." : "Wyślij zdjęcie"}
      </button>

      {uploadMutation.isError && (
        <p className="text-red-500 text-sm">Nie udało się wysłać zdjęcia.</p>
      )}
    </form>
  );
}
