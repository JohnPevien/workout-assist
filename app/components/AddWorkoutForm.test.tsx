import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import AddWorkoutForm from "./AddWorkoutForm";

afterEach(() => {
  cleanup();
});

function renderForm(onAddWorkout = vi.fn()) {
  render(<AddWorkoutForm onAddWorkout={onAddWorkout} />);
  return {
    onAddWorkout,
    nameInput: screen.getByLabelText("Exercise Name"),
    setsInput: screen.getByLabelText("Sets"),
    repsInput: screen.getByLabelText("Reps"),
    submitButton: screen.getByRole("button", { name: "Add Workout" }),
  };
}

describe("AddWorkoutForm", () => {
  it("defaults to 3 sets and 12 reps and keeps submit enabled", () => {
    const { setsInput, repsInput, submitButton } = renderForm();
    expect((setsInput as HTMLInputElement).value).toBe("3");
    expect((repsInput as HTMLInputElement).value).toBe("12");
    expect((submitButton as HTMLButtonElement).disabled).toBe(false);
  });

  it("adds a valid workout with the trimmed name and resets to defaults", () => {
    const { onAddWorkout, nameInput, setsInput, repsInput, submitButton } = renderForm();

    fireEvent.change(nameInput, { target: { value: "  Push-ups  " } });
    fireEvent.change(setsInput, { target: { value: "4" } });
    fireEvent.change(repsInput, { target: { value: "15" } });
    fireEvent.click(submitButton);

    expect(onAddWorkout).toHaveBeenCalledTimes(1);
    expect(onAddWorkout).toHaveBeenCalledWith({
      name: "Push-ups",
      sets: 4,
      reps: 15,
    });
    expect((nameInput as HTMLInputElement).value).toBe("");
    expect((setsInput as HTMLInputElement).value).toBe("3");
    expect((repsInput as HTMLInputElement).value).toBe("12");
    expect(screen.queryByText("Enter an exercise name.")).toBeNull();
  });

  it.each(["", "   "])("rejects a blank name %j without adding", (value) => {
    const { onAddWorkout, nameInput, submitButton } = renderForm();

    fireEvent.change(nameInput, { target: { value } });
    fireEvent.click(submitButton);

    expect(onAddWorkout).not.toHaveBeenCalled();
    expect(screen.getByText("Enter an exercise name.")).toBeTruthy();
    expect(nameInput.getAttribute("aria-invalid")).toBe("true");
    expect(nameInput.getAttribute("aria-describedby")).toBe("workout-name-error");
    expect(document.getElementById("workout-name-error")?.textContent).toBe(
      "Enter an exercise name.",
    );
  });

  it.each(["0", "-1", "2.5", "abc", "", "101"])(
    "rejects sets value %j without adding",
    (value) => {
      const { onAddWorkout, nameInput, setsInput, submitButton } = renderForm();

      fireEvent.change(nameInput, { target: { value: "Squats" } });
      fireEvent.change(setsInput, { target: { value } });
      fireEvent.click(submitButton);

      expect(onAddWorkout).not.toHaveBeenCalled();
      expect(screen.getByText("Sets must be a whole number between 1 and 100.")).toBeTruthy();
      expect(setsInput.getAttribute("aria-invalid")).toBe("true");
      expect(setsInput.getAttribute("aria-describedby")).toBe("workout-sets-error");
    },
  );

  it.each(["0", "-2", "3.5", "abc", "", "101"])(
    "rejects reps value %j without adding",
    (value) => {
      const { onAddWorkout, nameInput, repsInput, submitButton } = renderForm();

      fireEvent.change(nameInput, { target: { value: "Squats" } });
      fireEvent.change(repsInput, { target: { value } });
      fireEvent.click(submitButton);

      expect(onAddWorkout).not.toHaveBeenCalled();
      expect(screen.getByText("Reps must be a whole number between 1 and 100.")).toBeTruthy();
      expect(repsInput.getAttribute("aria-invalid")).toBe("true");
      expect(repsInput.getAttribute("aria-describedby")).toBe("workout-reps-error");
    },
  );

  it("shows an error for every invalid field at once", () => {
    const { onAddWorkout, setsInput, repsInput, submitButton } = renderForm();

    fireEvent.change(setsInput, { target: { value: "0" } });
    fireEvent.change(repsInput, { target: { value: "2.5" } });
    fireEvent.click(submitButton);

    expect(onAddWorkout).not.toHaveBeenCalled();
    expect(screen.getByText("Enter an exercise name.")).toBeTruthy();
    expect(screen.getByText("Sets must be a whole number between 1 and 100.")).toBeTruthy();
    expect(screen.getByText("Reps must be a whole number between 1 and 100.")).toBeTruthy();
  });

  it("clears errors and adds after fixing invalid input", () => {
    const { onAddWorkout, nameInput, setsInput, submitButton } = renderForm();

    fireEvent.click(submitButton);
    expect(screen.getByText("Enter an exercise name.")).toBeTruthy();

    fireEvent.change(nameInput, { target: { value: "Squats" } });
    fireEvent.change(setsInput, { target: { value: "2" } });
    fireEvent.click(submitButton);

    expect(onAddWorkout).toHaveBeenCalledTimes(1);
    expect(onAddWorkout).toHaveBeenCalledWith({ name: "Squats", sets: 2, reps: 12 });
    expect(screen.queryByText("Enter an exercise name.")).toBeNull();
    expect(screen.queryByText("Sets must be a whole number between 1 and 100.")).toBeNull();
  });
});
