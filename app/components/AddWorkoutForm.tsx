"use client";

import { useState } from "react";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { Label } from "../../components/ui/label";
import { Card, CardContent } from "../../components/ui/card";
import type { Workout } from "./WorkoutItem";

type AddWorkoutFormProps = {
  onAddWorkout: (workout: Omit<Workout, "completedSets">) => void;
};

type FormErrors = {
  name?: string;
  sets?: string;
  reps?: string;
};

// Keep the raw text so values like "2.5" can be rejected instead of parsed away.
function parseCount(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const value = Number(trimmed);
  if (!Number.isInteger(value) || value < 1 || value > 100) return null;
  return value;
}

export default function AddWorkoutForm({ onAddWorkout }: AddWorkoutFormProps) {
  const [name, setName] = useState("");
  const [sets, setSets] = useState("3");
  const [reps, setReps] = useState("12");
  const [errors, setErrors] = useState<FormErrors>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const parsedSets = parseCount(sets);
    const parsedReps = parseCount(reps);

    const nextErrors: FormErrors = {
      name: trimmedName === "" ? "Enter an exercise name." : undefined,
      sets:
        parsedSets === null
          ? "Sets must be a whole number between 1 and 100."
          : undefined,
      reps:
        parsedReps === null
          ? "Reps must be a whole number between 1 and 100."
          : undefined,
    };
    if (trimmedName === "" || parsedSets === null || parsedReps === null) {
      setErrors(nextErrors);
      return;
    }

    onAddWorkout({
      name: trimmedName,
      sets: parsedSets,
      reps: parsedReps,
    });
    setErrors({});
    setName("");
    setSets("3");
    setReps("12");
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="workout-name">Exercise Name</Label>
            <Input
              id="workout-name"
              type="text"
              name="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors({ ...errors, name: undefined });
              }}
              placeholder="e.g., Push-ups, Squats, etc."
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? "workout-name-error" : undefined}
            />
            {errors.name && (
              <p id="workout-name-error" className="text-sm text-red-500">
                {errors.name}
              </p>
            )}
          </div>

          <div className="flex gap-4">
            <div className="flex flex-col gap-1.5 w-1/2">
              <Label htmlFor="workout-sets">Sets</Label>
              <Input
                id="workout-sets"
                type="number"
                name="sets"
                value={sets}
                onChange={(e) => {
                  setSets(e.target.value);
                  if (errors.sets) setErrors({ ...errors, sets: undefined });
                }}
                min={1}
                max={100}
                aria-invalid={errors.sets ? true : undefined}
                aria-describedby={errors.sets ? "workout-sets-error" : undefined}
              />
              {errors.sets && (
                <p id="workout-sets-error" className="text-sm text-red-500">
                  {errors.sets}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5 w-1/2">
              <Label htmlFor="workout-reps">Reps</Label>
              <Input
                id="workout-reps"
                type="number"
                name="reps"
                value={reps}
                onChange={(e) => {
                  setReps(e.target.value);
                  if (errors.reps) setErrors({ ...errors, reps: undefined });
                }}
                min={1}
                max={100}
                aria-invalid={errors.reps ? true : undefined}
                aria-describedby={errors.reps ? "workout-reps-error" : undefined}
              />
              {errors.reps && (
                <p id="workout-reps-error" className="text-sm text-red-500">
                  {errors.reps}
                </p>
              )}
            </div>
          </div>

          <Button type="submit" className="w-full">
            Add Workout
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
