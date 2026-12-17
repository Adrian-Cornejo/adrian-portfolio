import { Component, type ErrorInfo, type ReactNode } from "react";
import { buttonClasses } from "../ui/buttonStyles";
import { Overlay } from "./Overlay";

interface PanelErrorBoundaryProps {
  onClose: () => void;
  children: ReactNode;
}

interface PanelErrorBoundaryState {
  failed: boolean;
}

/**
 * Keeps a failing dialog from unmounting the whole island (React removes the tree on an
 * uncaught render error, which leaves the page blank). Shows a recoverable message instead.
 */
export class PanelErrorBoundary extends Component<PanelErrorBoundaryProps, PanelErrorBoundaryState> {
  state: PanelErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): PanelErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("Error en el panel de Navidad", error, info.componentStack);
  }

  private close = () => {
    this.setState({ failed: false });
    this.props.onClose();
  };

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <Overlay label="Algo salió mal" onClose={this.close}>
        <div className="flex flex-col gap-4">
          <h2 className="font-serif text-2xl font-medium text-ink">Algo salió mal</h2>
          <p className="text-ink-dim">No pudimos abrir esta ventana. Recarga la página e inténtalo de nuevo.</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={() => window.location.reload()} className={buttonClasses("primary", "md", "flex-1")}>
              Recargar página
            </button>
            <button type="button" onClick={this.close} className={buttonClasses("outline", "md", "flex-1")}>
              Cerrar
            </button>
          </div>
        </div>
      </Overlay>
    );
  }
}
