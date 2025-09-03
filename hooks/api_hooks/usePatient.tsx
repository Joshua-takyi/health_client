"use client";

import { useAppContext } from "@/context/appContext";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { toast } from "sonner";

// Define types
interface PatientProps {
  first_name?: string;
  last_name?: string;
  phone?: string;
  age?: number;
  gender?: string;
}

interface Patient extends PatientProps {
  id: string;
  created_at: string;
  updated_at: string;
}

interface ApiError {
  message: string;
  status?: number;
}

// Custom hook for common patient operations
export function useApi() {
  const { api } = useAppContext();
  const queryClient = useQueryClient();

  const handleApiError = (error: unknown): ApiError => {
    if (error instanceof AxiosError) {
      return {
        message:
          error.response?.data?.message || error.message || "An error occurred",
        status: error.response?.status,
      };
    }
    return { message: "An unknown error occurred" };
  };

  return { api, queryClient, handleApiError };
}

// Patient creation hook
export function useCreatePatient() {
  const { api, queryClient, handleApiError } = useApi();

  return useMutation({
    mutationKey: ["createPatient"],
    mutationFn: async (patientData: PatientProps) => {
      try {
        const res = await api.post("/createPatient", patientData);
        if (!res.data) {
          throw new Error("Failed to create patient");
        }
        return res.data;
      } catch (error) {
        throw handleApiError(error);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
    },
  });
}

// Patient deletion hook
export function useDeletePatient() {
  const { api, queryClient, handleApiError } = useApi();

  return useMutation({
    mutationKey: ["deletePatient"],
    mutationFn: async (id: string) => {
      try {
        const res = await api.delete(`/patients/${id}`);
        if (!res.data) {
          throw new Error("Failed to delete patient from the collection");
        }
        return res.data;
      } catch (error) {
        throw handleApiError(error);
      }
    },
    onSuccess: () => {
      // Invalidate patient lists to refresh data
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      toast.success("patient successfully deleted")
    },
  });
}

// Patient update hook
export function useUpdatePatient(id: string) {
  const { api, queryClient, handleApiError } = useApi();

  return useMutation({
    mutationKey: ["updatePatient", id],
    mutationFn: async (patientData: PatientProps) => {
      try {
        const res = await api.patch(`/patients/${id}`, patientData);
        if (!res.data) {
          throw new Error("Failed to update patient data");
        }
        return res.data;
      } catch (error) {
        throw handleApiError(error);
      }
    },
    onSuccess: () => {
      toast.success("patient updated successfully")
      // Invalidate both general patient lists and specific patient data
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      queryClient.invalidateQueries({ queryKey: ["patient", id] });
    },
  });
}

export function useFetchPatients({
  limit,
  offset,
}: {
  limit: string;
  offset: string;
}) {
  const { api, handleApiError } = useApi();

  return useQuery({
    queryKey: ["patients", limit, offset],
    queryFn: async () => {
      try {
        const res = await api.get(`/patients?limit=${limit}&offset=${offset}`);
        return res.data.data as Patient[];
      } catch (error) {
        throw handleApiError(error);
      }
    },
  });
}

export function useFetchPatient(id: string) {
  const { api, handleApiError } = useApi();

  return useQuery({
    queryKey: ["patient", id],
    queryFn: async () => {
      if (!id) return null;

      try {
        const res = await api.get(`/patients/${id}`);
        return res.data as Patient;
      } catch (error) {
        throw handleApiError(error);
      }
    },
    enabled: !!id,
  });
}



interface DeleteManyProps {
  ids: string[]
}
export function useDeletePatients() {
  const { api, handleApiError, queryClient } = useApi()
  return useMutation({
    mutationKey: ["deleteMany"],
    mutationFn: async (ids: DeleteManyProps) => {
      try {

        const res = await api.delete("/patients", { data: ids })
        if (!res.data) {
          throw new Error("failed to delete patients")
        }
        return res.data
      } catch (error) {
        handleApiError(error)
      }
    },
    onSuccess: () => {
      toast.success("patients deleted successfully")
      queryClient.invalidateQueries({ queryKey: ["patients"] })
    }
  })
}
