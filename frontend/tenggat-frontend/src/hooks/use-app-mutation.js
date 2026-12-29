"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

/** Dasar semua perubahan data: menyegarkan data terkait dan memberi kabar berhasil atau gagal. */
export function useAppMutation(mutationFn, { success } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (data, variables) => {
      const message = typeof success === "function" ? success(data, variables) : success;
      if (message) toast.success(message);
    },
    onError: (error) => toast.error(error.message),
    // Tidak ditunggu, supaya dialog menutup dan perpindahan halaman terasa langsung.
    onSettled: () => {
      queryClient.invalidateQueries();
    },
  });
}
