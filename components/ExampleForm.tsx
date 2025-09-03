// components/ExampleForm.tsx
"use client";

import { useState } from "react";
import { useAppContext } from "@/context/appContext";
import { useMutationWithCsrf } from "@/hooks/useMutationWithCsrf";

export default function ExampleForm() {
  const [inputValue, setInputValue] = useState("");
  const { api, isCsrfTokenAvailable, isCsrfLoading } = useAppContext();

  // Example of a mutation that requires CSRF protection
  const mutation = useMutationWithCsrf({
    mutationFn: (data: { message: string }) => api.post("/api/example", data),
    onSuccess: () => {
      console.log("Mutation successful");
      setInputValue("");
    },
    onError: (error) => {
      console.error("Mutation error:", error);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({ message: inputValue });
  };

  if (isCsrfLoading) {
    return <div className="p-4">Loading CSRF protection...</div>;
  }

  if (!isCsrfTokenAvailable) {
    return (
      <div className="p-4 text-red-500">
        CSRF protection not available. Please refresh the page.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-4">
      <div>
        <label
          htmlFor="message"
          className="block text-sm font-medium text-gray-700"
        >
          Message
        </label>
        <input
          type="text"
          id="message"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          placeholder="Enter your message"
        />
      </div>
      <button
        type="submit"
        disabled={mutation.isPending}
        className="inline-flex justify-center rounded-md border border-transparent bg-indigo-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
      >
        {mutation.isPending ? "Submitting..." : "Submit"}
      </button>

      {mutation.isError && (
        <div className="text-red-500">
          Error: {(mutation.error as Error)?.message || "An error occurred"}
        </div>
      )}
    </form>
  );
}
