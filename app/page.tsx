"use client";

import { useState, useEffect } from "react";
import PlanningMode from "./components/PlanningMode";
import TrackingMode from "./components/TrackingMode";
import type { Workout } from "./components/WorkoutItem";

type Mode = "planning" | "tracking";

// Any invalid saved plan or mode discards everything and starts fresh; never repair.
function loadValidatedSession(): { workouts: Workout[]; mode: Mode } {
  const fresh: { workouts: Workout[]; mode: Mode } = {
    workouts: [],
    mode: "planning",
  };
  if (typeof window === "undefined") return fresh;
  try {
    const savedWorkouts = localStorage.getItem("workouts");
    const savedMode = localStorage.getItem("mode");
    if (savedWorkouts === null || savedMode === null) return fresh;
    if (savedMode !== "planning" && savedMode !== "tracking") return fresh;

    const parsed: unknown = JSON.parse(savedWorkouts);
    if (!Array.isArray(parsed)) return fresh;

    const workouts: Workout[] = [];
    for (const entry of parsed) {
      if (typeof entry !== "object" || entry === null || Array.isArray(entry)) {
        return fresh;
      }
      const { name, sets, reps, completedSets } = entry as Record<string, unknown>;
      if (typeof name !== "string" || name.trim() === "") return fresh;
      if (typeof sets !== "number" || !Number.isInteger(sets) || sets < 1 || sets > 100) {
        return fresh;
      }
      if (typeof reps !== "number" || !Number.isInteger(reps) || reps < 1 || reps > 100) {
        return fresh;
      }
      if (
        !Array.isArray(completedSets) ||
        completedSets.length !== sets ||
        !completedSets.every((completed) => typeof completed === "boolean")
      ) {
        return fresh;
      }
      workouts.push({
        name,
        sets,
        reps,
        completedSets: [...(completedSets as boolean[])],
      });
    }
    return { workouts, mode: savedMode };
  } catch {
    return fresh;
  }
}

export default function Home() {
  // Load initial state from localStorage or use defaults
  const [workouts, setWorkouts] = useState<Workout[]>(
    () => loadValidatedSession().workouts,
  );

  const [mode, setMode] = useState<Mode>(() => loadValidatedSession().mode);

  // Save state to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem("workouts", JSON.stringify(workouts));
      localStorage.setItem("mode", mode);
    } catch {
      // Blocked or full storage must not break the session; keep it in memory.
    }
  }, [workouts, mode]);

  // Handle adding a new workout
  const handleAddWorkout = (newWorkout: Omit<Workout, "completedSets">) => {
    const workoutWithSets = {
      ...newWorkout,
      completedSets: Array(newWorkout.sets).fill(false),
    };
    setWorkouts([...workouts, workoutWithSets]);
  };

  // Handle removing a workout
  const handleRemoveWorkout = (index: number) => {
    setWorkouts(workouts.filter((_, i) => i !== index));
  };

  // Handle toggling a set's completion status
  const handleToggleSet = (workoutIndex: number, setIndex: number) => {
    const newWorkouts = [...workouts];
    const newCompletedSets = [...newWorkouts[workoutIndex].completedSets];
    newCompletedSets[setIndex] = !newCompletedSets[setIndex];
    newWorkouts[workoutIndex] = {
      ...newWorkouts[workoutIndex],
      completedSets: newCompletedSets,
    };
    setWorkouts(newWorkouts);
  };

  // Handle resetting the session
  const handleReset = () => {
    setWorkouts([]);
    setMode("planning");
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 dark:text-white flex flex-col items-center p-4">
      <header className="w-full max-w-md mb-4">
        <h1 className="text-2xl font-bold">Workout Assist</h1>
        <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
          {mode === "planning" ? "Plan your workout routine" : "Track your workout progress"}
        </p>
      </header>

      <main className="w-full max-w-md flex-1">
        {mode === "planning" ? (
          <PlanningMode
            workouts={workouts}
            onAddWorkout={handleAddWorkout}
            onRemoveWorkout={handleRemoveWorkout}
            onStartSession={() => setMode("tracking")}
          />
        ) : (
          <TrackingMode
            workouts={workouts}
            onToggleSet={handleToggleSet}
            onReset={handleReset}
          />
        )}
      </main>

      <footer className="w-full max-w-md mt-6 pt-4 border-t border-gray-200 dark:border-gray-700 text-center text-xs text-gray-500 dark:text-gray-400">
        <p>Workout data is saved locally in your browser</p>
      </footer>
    </div>
  );
}
