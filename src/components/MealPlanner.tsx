import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useState } from "react";
import { format, startOfWeek, addDays, addWeeks, subWeeks } from "date-fns";
import type { MealPlan } from "../types";

const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack"] as const;
const DAYS = 7;

export function MealPlanner() {
  const [currentWeekStart, setCurrentWeekStart] = useState(
    startOfWeek(new Date(), { weekStartsOn: 0 })
  );

  const [mealPlans, setMealPlans] = useState<MealPlan[]>([
    {
      id: "1",
      userId: "user-1",
      date: addDays(currentWeekStart, 1),
      mealType: "dinner",
      recipeId: "recipe-1",
      recipeName: "Classic Margherita Pizza",
      recipeImage: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800",
      servings: 4,
    },
    {
      id: "2",
      userId: "user-1",
      date: addDays(currentWeekStart, 2),
      mealType: "dinner",
      recipeId: "recipe-2",
      recipeName: "Spicy Thai Basil Chicken",
      recipeImage: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=800",
      servings: 4,
    },
  ]);

  const goToPreviousWeek = () => {
    setCurrentWeekStart(subWeeks(currentWeekStart, 1));
  };

  const goToNextWeek = () => {
    setCurrentWeekStart(addWeeks(currentWeekStart, 1));
  };

  const goToToday = () => {
    setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 0 }));
  };

  const getMealForSlot = (day: number, mealType: typeof MEAL_TYPES[number]) => {
    const date = addDays(currentWeekStart, day);
    return mealPlans.find(
      (plan) =>
        format(plan.date, "yyyy-MM-dd") === format(date, "yyyy-MM-dd") &&
        plan.mealType === mealType
    );
  };

  const removeMeal = (id: string) => {
    setMealPlans(mealPlans.filter((plan) => plan.id !== id));
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Meal Planner</h1>
          <p className="text-muted-foreground">
            {format(currentWeekStart, "MMM d")} -{" "}
            {format(addDays(currentWeekStart, 6), "MMM d, yyyy")}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={goToToday}
            className="rounded-lg border px-4 py-2 font-medium hover:bg-muted"
          >
            Today
          </button>
          <button
            onClick={goToPreviousWeek}
            className="rounded-lg border p-2 hover:bg-muted"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={goToNextWeek}
            className="rounded-lg border p-2 hover:bg-muted"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="overflow-x-auto">
        <div className="min-w-max">
          {/* Day Headers */}
          <div className="mb-4 grid grid-cols-8 gap-2">
            <div className="w-32" /> {/* Spacer for meal type column */}
            {Array.from({ length: DAYS }).map((_, day) => {
              const date = addDays(currentWeekStart, day);
              const isToday = format(date, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd");

              return (
                <div
                  key={day}
                  className={`rounded-lg border p-3 text-center ${
                    isToday ? "border-primary bg-primary/5" : "bg-card"
                  }`}
                >
                  <p className="text-sm font-medium text-muted-foreground">
                    {format(date, "EEE")}
                  </p>
                  <p className={`text-xl font-bold ${isToday ? "text-primary" : ""}`}>
                    {format(date, "d")}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Meal Rows */}
          {MEAL_TYPES.map((mealType) => (
            <div key={mealType} className="mb-2 grid grid-cols-8 gap-2">
              <div className="flex w-32 items-center rounded-lg border bg-card px-3 py-2">
                <p className="text-sm font-semibold capitalize">{mealType}</p>
              </div>
              {Array.from({ length: DAYS }).map((_, day) => {
                const meal = getMealForSlot(day, mealType);

                return (
                  <div
                    key={day}
                    className="group relative min-h-[100px] rounded-lg border bg-card p-2 hover:border-primary"
                  >
                    {meal ? (
                      <div className="h-full">
                        <div className="relative h-16 overflow-hidden rounded-md bg-muted">
                          {meal.recipeImage && (
                            <img
                              src={meal.recipeImage}
                              alt={meal.recipeName}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        <p className="mt-2 line-clamp-2 text-xs font-medium">
                          {meal.recipeName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {meal.servings} servings
                        </p>
                        <button
                          onClick={() => removeMeal(meal.id)}
                          className="absolute right-1 top-1 rounded bg-background/90 p-1 text-destructive opacity-0 transition-opacity hover:bg-destructive hover:text-destructive-foreground group-hover:opacity-100"
                        >
                          <Plus className="h-3 w-3 rotate-45" />
                        </button>
                      </div>
                    ) : (
                      <button className="flex h-full w-full items-center justify-center opacity-0 transition-opacity hover:opacity-100">
                        <Plus className="h-6 w-6 text-muted-foreground" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-4 rounded-lg border bg-card p-4">
        <button className="rounded-lg bg-primary px-6 py-2 font-medium text-primary-foreground hover:bg-primary/90">
          Generate Shopping List
        </button>
        <button className="rounded-lg border px-6 py-2 font-medium hover:bg-muted">
          Print Week
        </button>
      </div>
    </div>
  );
}
