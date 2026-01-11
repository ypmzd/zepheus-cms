import { Trash2, Plus, Printer, Share2 } from "lucide-react";
import { useState } from "react";
import type { ShoppingListItem } from "../types";

const CATEGORY_ORDER = ["produce", "meat", "dairy", "pantry", "other"];

export function ShoppingList() {
  const [items, setItems] = useState<ShoppingListItem[]>([
    {
      id: "1",
      recipeId: "recipe-1",
      recipeName: "Classic Margherita Pizza",
      ingredient: "Fresh mozzarella",
      amount: 8,
      unit: "oz",
      checked: false,
      category: "dairy",
    },
    {
      id: "2",
      recipeId: "recipe-1",
      recipeName: "Classic Margherita Pizza",
      ingredient: "Fresh basil leaves",
      amount: 12,
      unit: "leaves",
      checked: false,
      category: "produce",
    },
    {
      id: "3",
      recipeId: "recipe-2",
      recipeName: "Spicy Thai Basil Chicken",
      ingredient: "Chicken breast",
      amount: 1.5,
      unit: "lbs",
      checked: false,
      category: "meat",
    },
  ]);

  const [newItem, setNewItem] = useState("");

  const toggleItem = (id: string) => {
    setItems(items.map((item) =>
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  const deleteItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const addItem = () => {
    if (!newItem.trim()) return;

    const item: ShoppingListItem = {
      id: Date.now().toString(),
      ingredient: newItem,
      amount: 1,
      unit: "item",
      checked: false,
      category: "other",
    };

    setItems([...items, item]);
    setNewItem("");
  };

  const clearCompleted = () => {
    setItems(items.filter((item) => !item.checked));
  };

  const groupedItems = items.reduce((acc, item) => {
    const category = item.category || "other";
    if (!acc[category]) acc[category] = [];
    acc[category].push(item);
    return acc;
  }, {} as Record<string, ShoppingListItem[]>);

  const sortedCategories = CATEGORY_ORDER.filter((cat) => groupedItems[cat]);

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Shopping List</h1>
          <p className="text-muted-foreground">
            {items.filter((i) => !i.checked).length} items remaining
          </p>
        </div>
        <div className="flex gap-2">
          <button className="rounded-lg border p-2 hover:bg-muted">
            <Printer className="h-5 w-5" />
          </button>
          <button className="rounded-lg border p-2 hover:bg-muted">
            <Share2 className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Add Item */}
      <div className="flex gap-2 rounded-lg border bg-card p-4">
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addItem()}
          placeholder="Add item to list..."
          className="flex-1 bg-transparent outline-none"
        />
        <button
          onClick={addItem}
          className="rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>

      {/* Clear Completed */}
      {items.some((i) => i.checked) && (
        <button
          onClick={clearCompleted}
          className="text-sm text-destructive hover:underline"
        >
          Clear completed items
        </button>
      )}

      {/* Items by Category */}
      <div className="space-y-6">
        {sortedCategories.map((category) => (
          <div key={category} className="rounded-lg border bg-card p-4">
            <h3 className="mb-4 text-lg font-semibold capitalize">{category}</h3>
            <div className="space-y-2">
              {groupedItems[category].map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/50"
                >
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => toggleItem(item.id)}
                    className="h-5 w-5 rounded"
                  />
                  <div className="flex-1">
                    <p
                      className={`font-medium ${
                        item.checked
                          ? "text-muted-foreground line-through"
                          : ""
                      }`}
                    >
                      {item.amount} {item.unit} {item.ingredient}
                    </p>
                    {item.recipeName && (
                      <p className="text-sm text-muted-foreground">
                        {item.recipeName}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => deleteItem(item.id)}
                    className="rounded-lg p-2 text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}

        {items.length === 0 && (
          <div className="rounded-lg border border-dashed p-12 text-center">
            <p className="text-lg font-medium">Your shopping list is empty</p>
            <p className="text-sm text-muted-foreground">
              Add items manually or generate from your recipes
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
