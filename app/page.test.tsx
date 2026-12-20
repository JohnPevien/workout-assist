import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Home from "./page";

const validWorkoutsJson = JSON.stringify([
  { name: "Squats", sets: 2, reps: 10, completedSets: [true, false] },
]);

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

function expectFreshPlanningSession() {
  expect(screen.getByText("Plan your workout routine")).toBeTruthy();
  expect(screen.getByText("No workouts added yet.")).toBeTruthy();
  expect(screen.queryByText("Squats")).toBeNull();
}

describe("Home load boundary", () => {
  it("starts a fresh planning session when nothing is saved", () => {
    render(<Home />);
    expectFreshPlanningSession();
  });

  it("restores a valid saved plan in planning mode exactly", () => {
    localStorage.setItem("workouts", validWorkoutsJson);
    localStorage.setItem("mode", "planning");

    render(<Home />);

    expect(screen.getByText("Plan your workout routine")).toBeTruthy();
    expect(screen.getByText("Squats")).toBeTruthy();
    expect(screen.getByText("2")).toBeTruthy();
    expect(screen.getByText("10")).toBeTruthy();
    expect(screen.queryByText("No workouts added yet.")).toBeNull();
  });

  it("restores a valid saved plan, completion flags, and tracking mode exactly", () => {
    localStorage.setItem("workouts", validWorkoutsJson);
    localStorage.setItem("mode", "tracking");

    render(<Home />);

    expect(screen.getByText("Track your workout progress")).toBeTruthy();
    expect(screen.getByText("Squats")).toBeTruthy();
    expect(screen.getByText("10 reps per set")).toBeTruthy();
    expect(screen.getByText("1/2")).toBeTruthy();
  });

  it.each([
    ["unparseable JSON", "{oops", "planning"],
    ["non-array JSON", JSON.stringify({ name: "Squats" }), "planning"],
    ["entry that is not an object", JSON.stringify([42]), "planning"],
    ["entry that is null", JSON.stringify([null]), "planning"],
    [
      "missing name",
      JSON.stringify([{ sets: 1, reps: 1, completedSets: [false] }]),
      "planning",
    ],
    [
      "blank name",
      JSON.stringify([{ name: "   ", sets: 1, reps: 1, completedSets: [false] }]),
      "planning",
    ],
    [
      "non-string name",
      JSON.stringify([{ name: 5, sets: 1, reps: 1, completedSets: [false] }]),
      "planning",
    ],
    [
      "sets zero",
      JSON.stringify([{ name: "Squats", sets: 0, reps: 10, completedSets: [] }]),
      "planning",
    ],
    [
      "sets above 100",
      JSON.stringify([
        { name: "Squats", sets: 101, reps: 10, completedSets: Array(101).fill(false) },
      ]),
      "planning",
    ],
    [
      "sets fractional",
      JSON.stringify([{ name: "Squats", sets: 2.5, reps: 10, completedSets: [false, false] }]),
      "planning",
    ],
    [
      "sets non-number",
      JSON.stringify([{ name: "Squats", sets: "2", reps: 10, completedSets: [false, false] }]),
      "planning",
    ],
    [
      "reps zero",
      JSON.stringify([{ name: "Squats", sets: 1, reps: 0, completedSets: [false] }]),
      "planning",
    ],
    [
      "reps above 100",
      JSON.stringify([{ name: "Squats", sets: 1, reps: 101, completedSets: [false] }]),
      "planning",
    ],
    [
      "reps fractional",
      JSON.stringify([{ name: "Squats", sets: 1, reps: 1.5, completedSets: [false] }]),
      "planning",
    ],
    [
      "reps non-number",
      JSON.stringify([{ name: "Squats", sets: 1, reps: "10", completedSets: [false] }]),
      "planning",
    ],
    [
      "completedSets wrong length",
      JSON.stringify([{ name: "Squats", sets: 2, reps: 10, completedSets: [false] }]),
      "planning",
    ],
    [
      "completedSets non-boolean entries",
      JSON.stringify([{ name: "Squats", sets: 2, reps: 10, completedSets: [1, false] }]),
      "planning",
    ],
    [
      "completedSets not an array",
      JSON.stringify([{ name: "Squats", sets: 1, reps: 10, completedSets: "yes" }]),
      "planning",
    ],
    ["unknown mode value", validWorkoutsJson, "bogus"],
    [
      "one bad entry discards a valid entry too",
      JSON.stringify([
        { name: "Squats", sets: 2, reps: 10, completedSets: [true, false] },
        { name: "Bad", sets: 0, reps: 10, completedSets: [] },
      ]),
      "tracking",
    ],
  ])("discards everything for %s and starts fresh", (_label, workouts, mode) => {
    localStorage.setItem("workouts", workouts);
    localStorage.setItem("mode", mode);

    render(<Home />);

    expectFreshPlanningSession();
  });

  it("discards a valid mode when workouts are missing", () => {
    localStorage.setItem("mode", "tracking");

    render(<Home />);

    expectFreshPlanningSession();
  });

  it("discards a valid plan when mode is missing", () => {
    localStorage.setItem("workouts", validWorkoutsJson);

    render(<Home />);

    expectFreshPlanningSession();
  });

  it("does not throw when localStorage.getItem throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("storage blocked");
    });

    render(<Home />);

    expectFreshPlanningSession();
  });

  it("does not throw when localStorage.setItem throws", () => {
    localStorage.setItem("workouts", validWorkoutsJson);
    localStorage.setItem("mode", "planning");
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("storage full");
    });

    render(<Home />);

    expect(screen.getByText("Squats")).toBeTruthy();
  });
});
