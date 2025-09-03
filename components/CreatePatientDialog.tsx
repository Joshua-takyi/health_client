"use client";

import { Button } from "@/components/ui/button";
import { UserPlus } from "lucide-react";
import { z } from "zod";
import { CreateResourceDialog, FormFieldConfig } from "./CreateResourceDialog";
import { useAppContext } from "@/context/appContext";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const patientSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  phone: z.string().min(1, "Phone number is required"),
  // Using z.enum ensures that the gender value must be one of the specified options.
  gender: z.enum(["Male", "Female", "Other"], {
    required_error: "Gender is required.",
  }),
  age: z.coerce.number().min(0, "Age must be a positive number"),
});

type PatientFormValues = z.infer<typeof patientSchema>;

const patientFormFields: FormFieldConfig<PatientFormValues>[] = [
  {
    name: "first_name",
    label: "First Name",
    type: "text",
    placeholder: "John",
  },
  {
    name: "last_name",
    label: "Last Name",
    type: "text",
    placeholder: "Doe",
  },
  {
    name: "phone",
    label: "Phone Number",
    type: "text",
    placeholder: "+1234567890",
  },
  {
    name: "gender",
    label: "Gender",
    type: "select",
    placeholder: "Select a gender",
    options: ["Male", "Female", "Other"],
  },
  {
    name: "age",
    label: "Age",
    type: "number",
    placeholder: "30",
  },
];

export function CreatePatientDialog() {
  const { api } = useAppContext();
  const queryClient = useQueryClient();

  const { mutateAsync } = useMutation({
    mutationFn: (patientData) => {
      return api.post("/createPatient", patientData);
    },
    onSuccess: () => {
      toast.success("patient created successfully",)
      queryClient.invalidateQueries({ queryKey: ["patients"] });
    },
    onError: (error) => {
      console.error("Failed to create patient:", error);
      throw error; // Re-throw to be caught by the form handler
    }
  });

  const handleSubmit = async (data: PatientFormValues) => {
    try {
      await mutateAsync(data);
    } catch (error) {
      throw error;
    }
  };

  return (
    <CreateResourceDialog
      title="Create New Patient"
      trigger={
        <Button variant="outline" size="sm" className="cursor-pointer">
          <UserPlus className="mr-2 h-4 w-4 " />
          Add Patient
        </Button>
      }
      schema={patientSchema}
      formFields={patientFormFields}
      defaultValues={{
        first_name: "",
        last_name: "",
        phone: "",
        gender: "",
        age: 0,
      }}
      // We pass our wrapper function as the submit handler.
      onSubmit={handleSubmit}
    />
  );
}
