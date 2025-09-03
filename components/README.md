# Reusable Components

This directory contains reusable components that can be used throughout the application.

## DeleteConfirmDialog

A flexible delete confirmation dialog component that can be used to confirm deletion actions across the application.

### Props

| Prop | Type | Description | Default |
|------|------|-------------|---------|
| `trigger` | ReactNode | Custom trigger element for the dialog | Trash icon button |
| `title` | string | Title of the dialog | "Are you sure?" |
| `description` | string | Description text in the dialog | "This action cannot be undone. Are you sure you want to delete this item?" |
| `onDeleteConfirm` | () => void | Function to call when delete is confirmed | Required |
| `isLoading` | boolean | Loading state to disable the delete button | false |

### Usage Examples

```tsx
import DeleteConfirmDialog from "@/components/confirmDialog";

// With default trigger (trash icon)
<DeleteConfirmDialog
  title="Delete Item"
  description="This item will be permanently deleted."
  onDeleteConfirm={() => console.log("Item deleted")}
/>

// With custom trigger
<DeleteConfirmDialog
  trigger={<Button variant="destructive">Delete Account</Button>}
  title="Delete Account"
  description="Are you sure you want to delete your account? All data will be permanently removed."
  onDeleteConfirm={() => console.log("Account deleted")}
/>

// With React Query mutation
const deleteMutation = useMutation({
  mutationFn: (id: string) => deleteItem(id),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['items'] });
  },
});

<DeleteConfirmDialog
  trigger={<Button variant="destructive">Delete Item</Button>}
  title="Delete Item"
  description="Are you sure you want to delete this item?"
  onDeleteConfirm={() => deleteMutation.mutate("item-id")}
  isLoading={deleteMutation.isPending}
/>
```