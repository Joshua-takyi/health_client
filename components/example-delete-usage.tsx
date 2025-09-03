// Example usage of the DeleteConfirmDialog component
import DeleteConfirmDialog from "@/components/confirmDialog";
import { Button } from "@/components/ui/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

// Example 1: Using with React Query mutation
function ExampleWithReactQuery() {
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();
  
  // Example mutation - replace with your actual API call
  const deleteItem = async (id: string) => {
    // Replace with your actual API call
    // await fetch(`/api/items/${id}`, { method: 'DELETE' });
    return Promise.resolve();
  };
  
  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteItem(id),
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['items'] });
    },
  });
  
  const handleDelete = () => {
    // Call your mutation with the item ID
    deleteMutation.mutate("item-id");
  };

  return (
    <>
      <Button variant="destructive" onClick={() => setIsOpen(true)}>Delete Item</Button>
      <DeleteConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Delete Item"
        description="Are you sure you want to delete this item? This action cannot be undone."
        onDeleteConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
      />
    </>
  );
}

// Example 2: Using with a custom trigger and async function
function ExampleWithCustomTrigger() {
  const [isOpen, setIsOpen] = useState(false);
  
  const handleDelete = async () => {
    try {
      // Replace with your actual API call
      // await fetch('/api/delete-endpoint', { method: 'DELETE' });
      console.log("Item deleted successfully");
    } catch (error) {
      console.error("Failed to delete item:", error);
    }
  };

  return (
    <>
      <Button variant="destructive" onClick={() => setIsOpen(true)}>Delete Account</Button>
      <DeleteConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Delete Account"
        description="Are you sure you want to delete your account? All data will be permanently removed."
        onDeleteConfirm={handleDelete}
      />
    </>
  );
}

// Example 3: Using with default trigger (trash icon)
function ExampleWithDefaultTrigger() {
  const [isOpen, setIsOpen] = useState(false);
  
  const handleDelete = async () => {
    // Your delete logic here
    console.log("Item deleted");
  };

  return (
    <>
      <Button variant="destructive" size="icon" onClick={() => setIsOpen(true)}>
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-trash">
          <path d="M3 6h18"/>
          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
        </svg>
      </Button>
      <DeleteConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Delete Item"
        description="This item will be permanently deleted."
        onDeleteConfirm={handleDelete}
      />
    </>
  );
}

export { ExampleWithReactQuery, ExampleWithCustomTrigger, ExampleWithDefaultTrigger };