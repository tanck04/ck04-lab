import { Component, type ReactNode } from "react";
import { useFacilityStore } from "../../state/facilityStore";
import { FacilityError } from "./FacilityError";

interface ExperienceBoundaryProps {
  children: ReactNode;
}

interface ExperienceBoundaryState {
  hasError: boolean;
  message: string;
}

/**
 * Catches a render-time failure anywhere in the 3D chunk (asset failure,
 * runtime error) and replaces it with the shared `FacilityError` UI instead
 * of a blank canvas (interaction-contracts.md §16). Error boundaries must be
 * class components — there is no hook equivalent.
 */
export class ExperienceBoundary extends Component<
  ExperienceBoundaryProps,
  ExperienceBoundaryState
> {
  state: ExperienceBoundaryState = { hasError: false, message: "" };

  static getDerivedStateFromError(error: unknown): ExperienceBoundaryState {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : "The facility failed to start.",
    };
  }

  componentDidCatch(error: unknown): void {
    console.error("[ExperienceBoundary]", error);
    useFacilityStore.getState().setPhase("error");
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false, message: "" });
    useFacilityStore.getState().setError(null);
    useFacilityStore.getState().setPhase("loading");
  };

  render() {
    if (this.state.hasError) {
      return (
        <FacilityError
          message="Something went wrong while starting the facility."
          detail={this.state.message}
          onRetry={this.handleRetry}
        />
      );
    }
    return this.props.children;
  }
}
