"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
// Import `FieldValues` and `Path` for strong typing with react-hook-form
import { useForm, FieldValues, Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
// Import all the select components
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { ReactNode, useState } from "react";
import { Loader2 } from "lucide-react";

// Updated the interface to support the "select" type and an "options" array.
export interface FormFieldConfig<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>;
  label: string;
  type: "text" | "email" | "password" | "number" | "select";
  placeholder?: string;
  options?: string[];
}

interface CreateResourceDialogProps<T extends z.ZodType<any, any>> {
  trigger: ReactNode;
  title: string;
  formFields: FormFieldConfig<z.infer<T>>[];
  schema: T;
  onSubmit: (data: z.infer<T>) => Promise<void>;
  defaultValues: Partial<z.infer<T>>;
}

export function CreateResourceDialog<T extends z.ZodType<any, any>>({
  trigger,
  title,
  formFields,
  schema,
  onSubmit,
  defaultValues,
}: CreateResourceDialogProps<T>) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<T>>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const handleFormSubmit = async (data: z.infer<T>) => {
    setIsLoading(true);
    try {
      await onSubmit(data);
      setOpen(false);
      form.reset();
    } catch (error) {
      console.error("Submission failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleFormSubmit)}
            className="space-y-4"
          >
            {formFields.map((fieldConfig) => (
              <FormField
                key={fieldConfig.name}
                control={form.control}
                name={fieldConfig.name}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{fieldConfig.label}</FormLabel>
                    {/* Conditionally render a Select or an Input based on the type */}
                    {fieldConfig.type === "select" ? (
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={fieldConfig.placeholder} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {/* Map over the options to create the select items */}
                          {fieldConfig.options?.map((option) => (
                            <SelectItem key={option} value={option}>
                              {option}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <FormControl>
                        <Input
                          type={fieldConfig.type}
                          placeholder={fieldConfig.placeholder}
                          {...field}
                          value={field.value ?? ""}
                        />
                      </FormControl>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary">
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" disabled={isLoading}>
                {isLoading && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Submit
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}